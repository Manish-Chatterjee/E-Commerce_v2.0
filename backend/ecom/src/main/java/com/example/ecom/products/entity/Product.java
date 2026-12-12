package com.example.ecom.products.entity;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "product")
public class Product {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	@Column
	private String productBrand;
	@Column
	private String productBrandLogo;
	@Column(unique = true, nullable = false)
	private String productId;
	@Column
	private String productName;
	@Column
	private BigDecimal price;
	@Column
	private Boolean stockAvailability;
	@Column
	private String productImage;
	@Column(nullable = false)
	private boolean wishlist = false;

//	boolean → defaults to false, cannot be null.
//	Boolean → can be true, false, or null.
	
//  JSONB implementation for faster global search (Dynamic JSONB filtering)
//	SELECT * FROM products WHERE attributes ->> 'brand' = 'Nike';
	@JdbcTypeCode(SqlTypes.JSON) // tells Hibernate to handle the Java field as JSON, SqlTypes.JSON identifies the JDBC JSON type.
	@Column(columnDefinition = "jsonb") // tells Hibernate to use PostgreSQL's JSONB column type.
	private Map<String, Object> attributes;
	
	public Map<String, Object> getAttributes() {
	    return attributes;
	}

	public void setAttributes(Map<String, Object> attributes) {
	    this.attributes = attributes;
	}
	
//  GIN indexing

	@OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
//	@JsonBackReference
	@JsonManagedReference("product-variants")
	private List<ProductVariant> variants = new ArrayList<>();

	public Long getId() {
		return id;
	}

	public String getProductBrand() {
		return productBrand;
	}

	public void setProductBrand(String productBrand) {
		this.productBrand = productBrand;
	}

	public String getProductBrandLogo() {
		return productBrandLogo;
	}

	public void setProductBrandLogo(String productBrandLogo) {
		this.productBrandLogo = productBrandLogo;
	}

	public String getProductId() {
		return productId;
	}

	public void setProductId(String string) {
		this.productId = string;
	}

	public String getProductName() {
		return productName;
	}

	public void setProductName(String productName) {
		this.productName = productName;
	}

	public BigDecimal getPrice() {
		return price;
	}

	public void setPrice(BigDecimal price) {
		this.price = price;
	}

	public Boolean getStockAvailability() {
		return stockAvailability;
	}

	public void setStockAvailability(Boolean stockAvailability) {
		this.stockAvailability = stockAvailability;
	}

	public String getProductImage() {
		return productImage;
	}

	public void setProductImage(String productImage) {
		this.productImage = productImage;
	}

	public Boolean getWishlist() {
		return wishlist;
	}

	public void setWishlist(Boolean wishlist) {
		this.wishlist = wishlist;
	}

	public Product() {
	}

	public Product(String productBrand, String productBrandLogo, String productName, BigDecimal price,
			Boolean stockAvailability, String productImage, Boolean wishlist) {
		this.productBrand = productBrand;
		this.productBrandLogo = productBrandLogo;
		this.productName = productName;
		this.price = price;
		this.stockAvailability = stockAvailability;
		this.productImage = productImage;
		this.wishlist = wishlist;
	}

	public List<ProductVariant> getVariants() {
		return variants;
	}

	public void setVariants(List<ProductVariant> variants) {
	    this.variants = variants;
	}
	
	public void addVariant(ProductVariant variant) {
	    variants.add(variant);
	    variant.setProduct(this);
	}

	public void removeVariant(ProductVariant variant) {
	    variants.remove(variant);
	    variant.setProduct(null);
	}
}
