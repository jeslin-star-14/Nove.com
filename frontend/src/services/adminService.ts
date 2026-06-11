import apiClient from '@/lib/axios'
import type { ApiResponse, PagedResponse, FilterParams } from '@/types/api.types'
import type { AdminDashboardStats, PlatformAnalytics, Banner, BannerRequest, PlatformSettings, ReportRequest, ActivityLog } from '@/types/admin.types'
import type { AuthUser } from '@/types/auth.types'

export const adminService = {
  getDashboardStats: () =>
    apiClient.get<ApiResponse<AdminDashboardStats>>('/admin/dashboard/stats'),

  getPlatformAnalytics: (period?: string) =>
    apiClient.get<ApiResponse<PlatformAnalytics>>('/admin/dashboard/analytics', {
      params: { period },
    }),

  getActivityLogs: (params?: FilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<ActivityLog>>>('/admin/activity-logs', { params }),

  // ─── Customers ────────────────────────────────────────────────────────────
  getAllCustomers: (params?: FilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<AuthUser>>>('/admin/customers', { params }),

  getCustomerById: (id: string) =>
    apiClient.get<ApiResponse<AuthUser>>(`/admin/customers/${id}`),

  blockCustomer: (id: string, reason: string) =>
    apiClient.patch<ApiResponse>(`/admin/customers/${id}/block`, { reason }),

  unblockCustomer: (id: string) =>
    apiClient.patch<ApiResponse>(`/admin/customers/${id}/unblock`),

  // ─── Categories ───────────────────────────────────────────────────────────
  getCategories: () =>
    apiClient.get<ApiResponse<any[]>>('/admin/categories'),

  createCategory: (data: any) =>
    apiClient.post<ApiResponse<any>>('/admin/categories', data),

  updateCategory: (id: string, data: any) =>
    apiClient.put<ApiResponse<any>>(`/admin/categories/${id}`, data),

  deleteCategory: (id: string) =>
    apiClient.delete<ApiResponse>(`/admin/categories/${id}`),

  createSubCategory: (categoryId: string, data: any) =>
    apiClient.post<ApiResponse<any>>(`/admin/categories/${categoryId}/subcategories`, data),

  updateSubCategory: (id: string, data: any) =>
    apiClient.put<ApiResponse<any>>(`/admin/subcategories/${id}`, data),

  deleteSubCategory: (id: string) =>
    apiClient.delete<ApiResponse>(`/admin/subcategories/${id}`),

  // ─── Banners ──────────────────────────────────────────────────────────────
  getBanners: () =>
    apiClient.get<ApiResponse<Banner[]>>('/admin/banners'),

  createBanner: (data: BannerRequest) =>
    apiClient.post<ApiResponse<Banner>>('/admin/banners', data),

  updateBanner: (id: string, data: Partial<BannerRequest>) =>
    apiClient.put<ApiResponse<Banner>>(`/admin/banners/${id}`, data),

  deleteBanner: (id: string) =>
    apiClient.delete<ApiResponse>(`/admin/banners/${id}`),

  // ─── Platform Settings ────────────────────────────────────────────────────
  getSettings: () =>
    apiClient.get<ApiResponse<PlatformSettings>>('/admin/settings'),

  updateSettings: (data: Partial<PlatformSettings>) =>
    apiClient.put<ApiResponse<PlatformSettings>>('/admin/settings', data),

  // ─── Reports ──────────────────────────────────────────────────────────────
  generateReport: (data: ReportRequest) =>
    apiClient.post('/admin/reports/generate', data, { responseType: 'blob' }),
}