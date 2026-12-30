package com.example.ecom.products.service;

import java.security.SecureRandom;
import java.util.List;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.example.ecom.products.repository.ProductRepository;
import com.example.ecom.products.repository.ProductVariantRepository;

import jakarta.transaction.Transactional;

import com.example.ecom.products.repository.ProductVariantRepository;
import com.example.ecom.products.entity.Product;
import com.example.ecom.products.entity.ProductVariant;
import com.example.ecom.products.entity.VariantImage;

import java.util.Map;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class ProductService {

//	@Autowired
//	private ProductRepository productRepository;

	private final ObjectMapper objectMapper;

	private final ProductRepository productRepository;
	private final ProductVariantRepository productVariantRepository;

	public ProductService(ProductRepository productRepository, ProductVariantRepository productVariantRepository,
			ObjectMapper objectMapper) {
		this.productRepository = productRepository;
		this.productVariantRepository = productVariantRepository;
		this.objectMapper = objectMapper;
	}

//	To generate random id for product_id
	private static final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

	private static final SecureRandom RANDOM = new SecureRandom();

	private String generateUniqueProductId() {
		String id;

		do {
			StringBuilder builder = new StringBuilder();

			for (int i = 0; i < 6; i++) {
				builder.append(CHARACTERS.charAt(RANDOM.nextInt(CHARACTERS.length())));
			}

			id = builder.toString();

		} while (productRepository.existsByProductId(id));

		return id;
	}

	// old logic for generating unique product id
//	private String generateUniqueProductId() {
//		String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
//		StringBuilder id = new StringBuilder();
//		Random random = new Random();
//
//		for (int i = 0; i < 6; i++) {
//			id.append(characters.charAt(random.nextInt(characters.length())));
//		}
//
//		return id.toString();
//	}

//	Generate unique variantId
	private String generateUniqueVariantId() {
		String id;

		do {
			id = generateUniqueProductId();
//		} while (productRepository.existsByProductId(id));
		} while (productVariantRepository.existsByVariantId(id));

		return id;
	}

//	APIs
	public Product getItemById(long id) {
//		return productRepository.findById(id).get();
		return productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
	}

	public List<Product> getAllProducts() {
		return productRepository.findAll();
	}

//	public void saveItem(Product product) {
//		product.setProductId(generateUniqueProductId());
//		productRepository.save(product);
//	}

	@Transactional
	public Product saveItem(Product product) {

		product.setProductId(generateUniqueProductId());

		if (product.getVariants() != null) {

			for (ProductVariant variant : product.getVariants()) {

				variant.setVariantId(generateUniqueVariantId());
				variant.setProduct(product);

				if (variant.getImages() != null) {

					for (VariantImage image : variant.getImages()) {
						image.setVariant(variant);
					}
				}
			}
		}

		return productRepository.save(product);
	}

	@Transactional
	public Product updateWishlist(Long id, Boolean wishlist) {

		Product product = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));

		product.setWishlist(wishlist);

		return productRepository.save(product);
	}

	@Transactional
	public Product updateStockAvailability(Long id, Boolean stockAvailability) {

		Product product = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));

		product.setStockAvailability(stockAvailability);

		return productRepository.save(product);
	}

	public Product getItemByProductId(String productId) {
		return productRepository.findByProductId(productId)
				.orElseThrow(() -> new RuntimeException("Product not found"));
	}

	public List<Product> findByAttributes(Map<String, Object> filters) {

		try {
			String jsonFilter = objectMapper.writeValueAsString(filters);

			return productRepository.findByAttributesContaining(jsonFilter);

		} catch (JsonProcessingException e) {
			throw new IllegalArgumentException("Unable to convert product filters to JSON", e);
		}
	}
	
	
	// Get all products with pagination
	public Page<Product> getAllProducts(Pageable pageable) {
	    return productRepository.findAll(pageable);
	}

	// Search products by name with pagination
	public Page<Product> searchProducts(
	        String productName,
	        Pageable pageable) {

	    return productRepository.findByProductNameContainingIgnoreCase(
	            productName,
	            pageable
	    );
	}

	// Filter products using JSONB with pagination
	public Page<Product> findByAttributes(
	        Map<String, Object> filters,
	        Pageable pageable) {

	    try {
	        String jsonFilter = objectMapper.writeValueAsString(filters);

	        return productRepository.findByAttributesContaining(
	                jsonFilter,
	                pageable
	        );

	    } catch (JsonProcessingException e) {
	        throw new IllegalArgumentException(
	                "Unable to convert product filters to JSON", e
	        );
	    }
	}

}
