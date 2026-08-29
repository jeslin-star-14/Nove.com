import apiClient, { uploadClient } from '@/lib/axios'
import type { ApiResponse, PagedResponse } from '@/types/api.types'
import type { Product, CreateProductRequest, ProductFilterParams, ProductReview } from '@/types/product.types'

const BASE = '/products'

export const productService = {
  // ─── Public ───────────────────────────────────────────────────────────────
  getProducts: (params?: ProductFilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<Product>>>(`${BASE}`, { params }),

  getProductById: (id: string) =>
    apiClient.get<ApiResponse<Product>>(`${BASE}/${id}`),

  getProductBySlug: (slug: string) =>
    apiClient.get<ApiResponse<Product>>(`${BASE}/slug/${slug}`),

  getFeaturedProducts: (limit = 12) =>
    apiClient.get<ApiResponse<Product[]>>(`${BASE}/featured`, { params: { limit } }),

  getProductsByCategory: (categoryId: string, params?: ProductFilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<Product>>>(`${BASE}/category/${categoryId}`, { params }),

  getProductsBySeller: (sellerId: string, params?: ProductFilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<Product>>>(`${BASE}/seller/${sellerId}`, { params }),

  getProductReviews: (productId: string, page = 0, size = 10) =>
    apiClient.get<ApiResponse<PagedResponse<ProductReview>>>(`${BASE}/${productId}/reviews`, {
      params: { page, size },
    }),

  searchProducts: (query: string, params?: ProductFilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<Product>>>(`${BASE}/search`, {
      params: { q: query, ...params },
    }),

  // ─── Seller ───────────────────────────────────────────────────────────────
  createProduct: (data: CreateProductRequest) =>
    apiClient.post<ApiResponse<Product>>(`/seller/products`, data),

  updateProduct: (id: string, data: Partial<CreateProductRequest>) =>
    apiClient.put<ApiResponse<Product>>(`/seller/products/${id}`, data),

  deleteProduct: (id: string) =>
    apiClient.delete<ApiResponse>(`/seller/products/${id}`),

  toggleProductStatus: (id: string, active: boolean) =>
    apiClient.patch<ApiResponse<Product>>(`/seller/products/${id}/status?active=${active}`),

  uploadProductImages: (productId: string, files: FormData) =>
    uploadClient.post<ApiResponse<Product>>(`/seller/products/${productId}/images`, files, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteProductImage: (productId: string, imageId: string) =>
    apiClient.delete<ApiResponse>(`/seller/products/${productId}/images/${imageId}`),

  reorderProductImages: (productId: string, imageIds: string[]) =>
    apiClient.patch<ApiResponse>(`/seller/products/${productId}/images/reorder`, { imageIds }),

  getSellerProducts: (params?: ProductFilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<Product>>>(`/seller/products`, { params }),

  // ─── Admin ────────────────────────────────────────────────────────────────
  blockProduct: (id: string, reason: string) =>
    apiClient.patch<ApiResponse>(`/admin/products/${id}/block`, { reason }),

  unblockProduct: (id: string) =>
    apiClient.patch<ApiResponse>(`/admin/products/${id}/unblock`),
}