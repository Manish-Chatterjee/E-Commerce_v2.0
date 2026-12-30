import { apiClient } from "@/api/apiClient";
import type { Product } from "../types/product";
import type { PageResponse } from "../types/pageResponse";

export const getAllProducts = () => {
  return apiClient<Product[]>("/products/allProducts");
};

// export const getProductById = (id: string) =>
//   apiClient<Product>(`/products/${id}`);

// export const createProduct = (product: Product) =>
//   apiClient<Product>("/products", {
//     method: "POST",
//     body: JSON.stringify(product),
//   });

export const updateProduct = (id: number, product: Product) =>
  apiClient<Product>(`/products/update/${id}`, {
    method: "PUT",
    body: JSON.stringify(product),
  });

export const updateWishlist = (productId: string, wishlist: boolean) =>
  apiClient<Product>(`/products/${productId}/wishlist`, {
    method: "PATCH",
    body: JSON.stringify({ wishlist }),
  });

// export const deleteProduct = (id: string) =>
//   apiClient<void>(`/products/${id}`, {
//     method: "DELETE",
//   });

// using pagination
export const getProductsPage = (
  page: number,
  size: number,
  // sortBy = "id",
  // direction = "asc",
  searchQuery = "",
) => {
  const endpoint = searchQuery.trim()
    ? `/products/search?productName=${encodeURIComponent(searchQuery.trim())}&page=${page}&size=${size}`
    : `/products/page?page=${page}&size=${size}`;

  return apiClient<PageResponse<Product>>(endpoint);
};
