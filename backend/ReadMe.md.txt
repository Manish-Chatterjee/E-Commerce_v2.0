## PostgreSQL JSONB & GIN Indexing

### Overview

In the PostgreSQL implementation of **esntls**, product attributes are stored using PostgreSQL's native `JSONB` data type. This provides flexibility for storing product-specific specifications without requiring additional database columns for every possible attribute.

A **GIN (Generalized Inverted Index)** is applied to the JSONB column to optimize searches involving product attributes.

### 1. JSONB Column Implementation

The `Product` entity uses Hibernate's JSON mapping to store flexible product attributes.

```java
@JdbcTypeCode(SqlTypes.JSON)
@Column(name = "attributes", columnDefinition = "jsonb")
private Map<String, Object> attributes;
```

Example product attributes:

```json
{
  "brand": "Nike",
  "category": "Footwear",
  "material": "Leather",
  "features": [
    "Air Cushioning",
    "Lightweight",
    "Durable"
  ],
  "specifications": {
    "weight": "450g",
    "sizes": [7, 8, 9, 10]
  }
}
```

**Why JSONB?**

- Stores flexible, semi-structured product information.
- Supports nested objects and arrays.
- Provides native JSON querying capabilities.
- Avoids creating additional columns for every product-specific specification.
- Stores JSON in a decomposed binary format, enabling efficient querying.

### 2. GIN Index Implementation

A GIN index was created on the `attributes` column.

```sql
CREATE INDEX idx_product_attributes_gin
ON public.product
USING GIN (attributes);
```

**Why GIN?**

GIN indexes are useful when searching inside composite values such as JSONB documents, arrays, and other multi-value data.

For this implementation, the GIN index helps PostgreSQL locate products matching JSONB attribute conditions without having to inspect every document.

### 3. JSONB Containment Queries

PostgreSQL provides the `@>` containment operator to check whether a JSONB document contains a specified structure.

**Example: Search by brand**

```sql
SELECT *
FROM product
WHERE attributes @> '{"brand":"Nike"}'::jsonb;
```

**Example: Search by multiple attributes**

```sql
SELECT *
FROM product
WHERE attributes @> '{"brand":"Nike","material":"Leather"}'::jsonb;
```

**Example: Search nested attributes**

```sql
SELECT *
FROM product
WHERE attributes @> 
'{"specifications":{"weight":"450g"}}'::jsonb;
```

**Example: Search array values**

```sql
SELECT *
FROM product
WHERE attributes @> 
'{"features":["Lightweight"]}'::jsonb;
```

### 4. Spring Boot Integration

A native PostgreSQL query was implemented in `ProductRepository`.

```java
@Query(value = """
    SELECT *
    FROM product
    WHERE attributes @> CAST(:filter AS jsonb)
    """, nativeQuery = true)
List<Product> findByAttributesContaining(
    @Param("filter") String filter
);
```

The service converts the incoming filter map into JSON before passing it to the repository.

```java
public List<Product> findByAttributes(
    Map<String, Object> filters
) {
    try {
        String jsonFilter =
            objectMapper.writeValueAsString(filters);

        return productRepository
            .findByAttributesContaining(jsonFilter);

    } catch (JsonProcessingException e) {
        throw new IllegalArgumentException(
            "Unable to convert product filters to JSON", e
        );
    }
}
```

**API Endpoint**

```http
POST /api/products/search/attributes
Content-Type: application/json
```

Example request:

```json
{
  "brand": "Nike",
  "material": "Leather"
}
```

The API returns products whose JSONB attributes contain the requested key-value pairs.

### 5. Query Execution Plan & Index Verification

PostgreSQL's `EXPLAIN ANALYZE` was used to verify whether the GIN index was being utilized.

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, attributes
FROM public.product
WHERE attributes @> '{"brand":"Nike"}'::jsonb;
```

To verify index usage during testing, sequential scans were temporarily discouraged:

```sql
SET enable_seqscan = OFF;
```

The execution plan confirmed the use of the GIN index:

```text
Bitmap Heap Scan on product
  -> Bitmap Index Scan on idx_product_attributes_gin
```

**What this demonstrates:**

- PostgreSQL successfully recognized the JSONB containment condition.
- The GIN index was selected to locate matching product records.
- A Bitmap Index Scan was used to identify matching rows.
- The index was verified through the actual execution plan.

> Note: `enable_seqscan = OFF` was used only for testing index availability. PostgreSQL normally chooses the execution plan it estimates to be most efficient. With a small dataset, a sequential scan may be faster than an index scan.

### 6. Key Takeaways

| Concept | Implementation |
|---|---|
| Database | PostgreSQL |
| Data type | JSONB |
| Hibernate mapping | `@JdbcTypeCode(SqlTypes.JSON)` |
| Indexing strategy | GIN |
| Index name | `idx_product_attributes_gin` |
| Query operator | `@>` |
| Repository | Native SQL query |
| API integration | Spring Boot REST API |
| Verification | `EXPLAIN (ANALYZE, BUFFERS)` |

**Technical Concepts Demonstrated**

- PostgreSQL JSONB data modelling
- GIN indexing and inverted indexes
- JSONB containment operators
- Native SQL queries in Spring Data JPA
- Dynamic filtering using Java Maps and Jackson ObjectMapper
- Query execution plan analysis
- Database-level query optimization
