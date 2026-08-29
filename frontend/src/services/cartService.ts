import apiClient from '@/lib/axios'
import type { ApiResponse } from '@/types/api.types'
import type { Cart, AddToCartRequest, UpdateCartItemRequest, ApplyCouponRequest } from '@/types/cart.types'

const BASE = '/customer/cart'

export const cartService = {
  getCart: () =>
    apiClient.get<ApiResponse<Cart>>(BASE),

  addItem: (data: AddToCartRequest) =>
    apiClient.post<ApiResponse<Cart>>(`${BASE}/items?productId=${data.productId}&quantity=${data.quantity || 1}`),

  updateItem: (itemId: string, data: UpdateCartItemRequest) =>
    apiClient.put<ApiResponse<Cart>>(`${BASE}/items/${itemId}?quantity=${data.quantity}`),

  removeItem: (itemId: string) =>
    apiClient.delete<ApiResponse<Cart>>(`${BASE}/items/${itemId}`),

  clearCart: () =>
    apiClient.delete<ApiResponse>(BASE),

  applyCoupon: (data: ApplyCouponRequest) =>
    apiClient.post<ApiResponse<Cart>>(`${BASE}/coupon`, data),

  removeCoupon: () =>
    apiClient.delete<ApiResponse<Cart>>(`${BASE}/coupon`),

  saveForLater: (itemId: string) =>
    apiClient.patch<ApiResponse<Cart>>(`${BASE}/items/${itemId}/save-for-later`),

  moveToCart: (itemId: string) =>
    apiClient.patch<ApiResponse<Cart>>(`${BASE}/items/${itemId}/move-to-cart`),
}