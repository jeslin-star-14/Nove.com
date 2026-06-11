import apiClient, { uploadClient } from '@/lib/axios'
import type { ApiResponse, PagedResponse, FilterParams } from '@/types/api.types'
import type { SellerProfile, SellerRegisterRequest, SellerSummary, SellerDashboardStats, SellerAnalytics } from '@/types/seller.types'

export const sellerService = {
  // ─── Public ───────────────────────────────────────────────────────────────
  getPublicProfile: (sellerId: string) =>
    apiClient.get<ApiResponse<SellerProfile>>(`/public/sellers/${sellerId}`),

  // ─── Registration ─────────────────────────────────────────────────────────
  register: (data: SellerRegisterRequest) =>
    apiClient.post<ApiResponse>('/public/sellers/register', data),

  uploadDocuments: (formData: FormData) =>
    uploadClient.post<ApiResponse>('/public/sellers/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // ─── Seller Dashboard ─────────────────────────────────────────────────────
  getDashboardStats: () =>
    apiClient.get<ApiResponse<SellerDashboardStats>>('/seller/dashboard/stats'),

  getAnalytics: (period?: string) =>
    apiClient.get<ApiResponse<SellerAnalytics>>('/seller/dashboard/analytics', {
      params: { period },
    }),

  getProfile: () =>
    apiClient.get<ApiResponse<SellerProfile>>('/seller/profile'),

  updateProfile: (data: Partial<SellerProfile>) =>
    apiClient.put<ApiResponse<SellerProfile>>('/seller/profile', data),

  uploadShopLogo: (formData: FormData) =>
    uploadClient.post<ApiResponse<{ url: string }>>('/seller/profile/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // ─── Admin ────────────────────────────────────────────────────────────────
  getAllSellers: (params?: FilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<SellerSummary>>>('/admin/sellers', { params }),

  getSellerById: (id: string) =>
    apiClient.get<ApiResponse<SellerProfile>>(`/admin/sellers/${id}`),

  approveSeller: (id: string) =>
    apiClient.patch<ApiResponse<SellerProfile>>(`/admin/sellers/${id}/approve`),

  rejectSeller: (id: string, reason: string) =>
    apiClient.patch<ApiResponse<SellerProfile>>(`/admin/sellers/${id}/reject`, { reason }),

  blockSeller: (id: string, reason: string) =>
    apiClient.patch<ApiResponse<SellerProfile>>(`/admin/sellers/${id}/block`, { reason }),

  suspendSeller: (id: string, reason: string) =>
    apiClient.patch<ApiResponse<SellerProfile>>(`/admin/sellers/${id}/suspend`, { reason }),

  reactivateSeller: (id: string) =>
    apiClient.patch<ApiResponse<SellerProfile>>(`/admin/sellers/${id}/reactivate`),
}