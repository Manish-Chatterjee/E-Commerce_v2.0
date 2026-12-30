package com.example.ecom.products.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.ecom.products.entity.Product;
import com.example.ecom.products.service.ProductService;

@CrossOrigin(origins = "http://localhost:5173") // for cors limitation in fe
@RestController
@RequestMapping("/api/products")
public class ProductController {

//	@Autowired (field-level injection)
//	private ProductService productService;

	private final ProductService productService;

	public ProductController(ProductService productService) {
		this.productService = productService;
	}

//	@GetMapping("/id/{id}")   without ResponseEntity
//	public Product getItemById(@PathVariable long id) {
//		return productService.getItemById(id);
//	}

	@GetMapping("/id/{id}")
	public ResponseEntity<Product> getItemById(@PathVariable long id) {
		return ResponseEntity.ok(productService.getItemById(id));
	}

	@GetMapping("/{productId}")
	public ResponseEntity<Product> getItemByProductId(@PathVariable String productId) {
		return ResponseEntity.ok(productService.getItemByProductId(productId));
	}

	@GetMapping("/allProducts")
	public ResponseEntity<List<Product>> getAllProducts() {
		return ResponseEntity.ok(productService.getAllProducts());
	}

	@PostMapping("/save")
	public ResponseEntity<Product> saveProduct(@RequestBody Product product) {
		return ResponseEntity.ok(productService.saveItem(product));
	}
	
	@PostMapping("/search/attributes")
	public List<Product> searchByAttributes(
	        @RequestBody Map<String, Object> filters) {

	    return productService.findByAttributes(filters);
	}

	@PatchMapping("/{id}/wishlist")
	public ResponseEntity<Product> updateWishlist(@PathVariable Long id, @RequestBody Map<String, Boolean> request) {

		return ResponseEntity.ok(productService.updateWishlist(id, request.get("wishlist")));
	}

	@PatchMapping("/{id}/stockAvailability")
	public ResponseEntity<Product> updateStockAvailability(@PathVariable Long id,
			@RequestBody Map<String, Boolean> request) {

		return ResponseEntity.ok(productService.updateStockAvailability(id, request.get("stockAvailability")));
	}
	

	// Get all products with pagination and sorting
	@GetMapping("/page")
	public ResponseEntity<Page<Product>> getAllProductsPage(
	        @RequestParam(defaultValue = "0") int page,
	        @RequestParam(defaultValue = "15") int size,
	        @RequestParam(defaultValue = "id") String sortBy,
	        @RequestParam(defaultValue = "asc") String direction) {

	    Sort sort = direction.equalsIgnoreCase("desc")
	            ? Sort.by(sortBy).descending()
	            : Sort.by(sortBy).ascending();

	    Pageable pageable = PageRequest.of(page, size, sort);

	    return ResponseEntity.ok(
	            productService.getAllProducts(pageable)
	    );
	}

	// Search products by name
	@GetMapping("/search")
	public ResponseEntity<Page<Product>> searchProducts(
	        @RequestParam String productName,
	        @RequestParam(defaultValue = "0") int page,
	        @RequestParam(defaultValue = "15") int size,
	        @RequestParam(defaultValue = "id") String sortBy,
	        @RequestParam(defaultValue = "asc") String direction) {

	    Sort sort = direction.equalsIgnoreCase("desc")
	            ? Sort.by(sortBy).descending()
	            : Sort.by(sortBy).ascending();

	    Pageable pageable = PageRequest.of(page, size, sort);

	    return ResponseEntity.ok(
	            productService.searchProducts(productName, pageable)
	    );
	}

	// Filter products using JSONB attributes
	@GetMapping("/filter")
	public ResponseEntity<Page<Product>> filterProducts(
	        @RequestParam Map<String, Object> filters,
	        @RequestParam(defaultValue = "0") int page,
	        @RequestParam(defaultValue = "15") int size,
	        @RequestParam(defaultValue = "id") String sortBy,
	        @RequestParam(defaultValue = "asc") String direction) {

	    Sort sort = direction.equalsIgnoreCase("desc")
	            ? Sort.by(sortBy).descending()
	            : Sort.by(sortBy).ascending();

	    Pageable pageable = PageRequest.of(page, size, sort);

	    return ResponseEntity.ok(
	            productService.findByAttributes(filters, pageable)
	    );
	}


	// Needed proper api structure for backend related to every feature present in
	// frontend.
	// Use Swagger to re-build api structure.

//	Response Entity use
//	The main purpose of ResponseEntity is to give you complete programmatic control over the entire HTTP response—specifically the status code, HTTP headers, and response body—directly from your controller method.
//	When you return a plain Java object (like Product) from a @RestController method, Spring Boot automatically serializes it into JSON and defaults to a 200 OK status code. ResponseEntity steps in when a simple 200 OK is not enough.

}
