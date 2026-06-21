import apiClient, { uploadClient } from '@/lib/axios'
import type { ApiResponse } from '@/types/api.types'
import type { Address, AddressRequest, UpdateProfileRequest } from '@/types/user.types'
import type { AuthUser } from '@/types/auth.types'

export const userService = {
  getProfile: () =>
    apiClient.get<ApiResponse<AuthUser>>('/customer/profile'),

  updateProfile: (data: UpdateProfileRequest) =>
    apiClient.put<ApiResponse<AuthUser>>('/customer/profile', data),

  uploadAvatar: (formData: FormData) =>
    uploadClient.post<ApiResponse<{ url: string }>>('/customer/profile/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // ─── Addresses ────────────────────────────────────────────────────────────
  getAddresses: () =>
    apiClient.get<ApiResponse<Address[]>>('/customer/addresses'),

  createAddress: (data: AddressRequest) =>
    apiClient.post<ApiResponse<Address>>('/customer/addresses', data),

  updateAddress: (id: string, data: AddressRequest) =>
    apiClient.put<ApiResponse<Address>>(`/customer/addresses/${id}`, data),

  deleteAddress: (id: string) =>
    apiClient.delete<ApiResponse>(`/customer/addresses/${id}`),

  setDefaultAddress: (id: string) =>
    apiClient.patch<ApiResponse<Address>>(`/customer/addresses/${id}/default`),

  // ─── Wishlist ─────────────────────────────────────────────────────────────
  getWishlist: () =>
    apiClient.get<ApiResponse<any[]>>('/customer/wishlist'),

  addToWishlist: (productId: string) =>
    apiClient.post<ApiResponse>(`/customer/wishlist/${productId}`),

  removeFromWishlist: (productId: string) =>
    apiClient.delete<ApiResponse>(`/customer/wishlist/${productId}`),

  isInWishlist: (productId: string) =>
    apiClient.get<ApiResponse<{ inWishlist: boolean }>>(`/customer/wishlist/${productId}/check`),
}