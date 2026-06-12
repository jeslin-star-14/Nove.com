import apiClient from '@/lib/axios'
import type { ApiResponse, PagedResponse, FilterParams } from '@/types/api.types'
import type { SubscriptionPlan, SellerSubscription, SubscriptionPlanRequest } from '@/types/subscription.types'

export const subscriptionService = {
  // ─── Seller ───────────────────────────────────────────────────────────────
  getMySubscription: () =>
    apiClient.get<ApiResponse<SellerSubscription>>('/seller/subscriptions/current'),

  getSubscriptionHistory: (params?: FilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<SellerSubscription>>>('/seller/subscriptions/history', { params }),

  getAvailablePlans: () =>
    apiClient.get<ApiResponse<SubscriptionPlan[]>>('/seller/subscriptions/plans'),

  // ─── Admin ────────────────────────────────────────────────────────────────
  getAllPlans: () =>
    apiClient.get<ApiResponse<SubscriptionPlan[]>>('/admin/subscriptions/plans'),

  createPlan: (data: SubscriptionPlanRequest) =>
    apiClient.post<ApiResponse<SubscriptionPlan>>('/admin/subscriptions/plans', data),

  updatePlan: (id: string, data: Partial<SubscriptionPlanRequest>) =>
    apiClient.put<ApiResponse<SubscriptionPlan>>(`/admin/subscriptions/plans/${id}`, data),

  deletePlan: (id: string) =>
    apiClient.delete<ApiResponse>(`/admin/subscriptions/plans/${id}`),

  getAllSellerSubscriptions: (params?: FilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<SellerSubscription>>>('/admin/subscriptions', { params }),

  waiveSubscription: (sellerId: string, reason: string) =>
    apiClient.patch<ApiResponse<SellerSubscription>>(
      `/admin/subscriptions/sellers/${sellerId}/waive`,
      { reason },
    ),

  extendSubscription: (sellerId: string, months: number) =>
    apiClient.patch<ApiResponse<SellerSubscription>>(
      `/admin/subscriptions/sellers/${sellerId}/extend`,
      { months },
    ),

  getExpiringSubscriptions: (days = 7) =>
    apiClient.get<ApiResponse<SellerSubscription[]>>('/admin/subscriptions/expiring', {
      params: { days },
    }),
}