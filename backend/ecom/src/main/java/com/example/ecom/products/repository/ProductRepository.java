package com.example.ecom.products.repository;

import java.util.Optional;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.ecom.products.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

	boolean existsByProductId(String productId);

	Optional<Product> findByProductId(String productId);

	// Product name search with pagination
	Page<Product> findByProductNameContainingIgnoreCase(String productName, Pageable pageable);

	// JSONB filtering with pagination
	@Query(value = """
			SELECT *
			FROM product
			WHERE attributes @> CAST(:filter AS jsonb)
			""", countQuery = """
			SELECT COUNT(*)
			FROM product
			WHERE attributes @> CAST(:filter AS jsonb)
			""", nativeQuery = true)
	Page<Product> findByAttributesContaining(@Param("filter") String filter, Pageable pageable);

	// Existing non-paginated JSONB query
	@Query(value = """
			SELECT *
			FROM product
			WHERE attributes @> CAST(:filter AS jsonb)
			""", nativeQuery = true)
	List<Product> findByAttributesContaining(@Param("filter") String filter);

	// The @> operator checks whether the JSONB column contains the supplied JSON
	// structure.
	// attributes @> '{"brand":"Nike"}'::jsonb
}
