import apiClient from '@/lib/axios'
import type { ApiResponse, PagedResponse, FilterParams } from '@/types/api.types'
import type { Order, CreateOrderRequest, CheckoutSummary } from '@/types/order.types'

export const orderService = {
  // ─── Customer ─────────────────────────────────────────────────────────────
  previewCheckout: (data: CreateOrderRequest) =>
    apiClient.post<ApiResponse<CheckoutSummary>>('/customer/checkout/preview', data),

  placeOrder: (data: CreateOrderRequest) =>
    apiClient.post<ApiResponse<Order>>('/customer/orders', data),

  getMyOrders: (params?: FilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<Order>>>('/customer/orders', { params }),

  getOrderById: (id: string) =>
    apiClient.get<ApiResponse<Order>>(`/customer/orders/${id}`),

  cancelOrder: (id: string, reason: string) =>
    apiClient.patch<ApiResponse<Order>>(`/customer/orders/${id}/cancel`, { reason }),

  downloadInvoice: (id: string) =>
    apiClient.get(`/customer/orders/${id}/invoice`, { responseType: 'blob' }),

  // ─── Seller ───────────────────────────────────────────────────────────────
  getSellerOrders: (params?: FilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<Order>>>('/seller/orders', { params }),

  getSellerOrderById: (id: string) =>
    apiClient.get<ApiResponse<Order>>(`/seller/orders/${id}`),

  acceptOrder: (id: string) =>
    apiClient.patch<ApiResponse<Order>>(`/seller/orders/${id}/accept`),

  rejectOrder: (id: string, reason: string) =>
    apiClient.patch<ApiResponse<Order>>(`/seller/orders/${id}/reject`, { reason }),

  markPacked: (id: string) =>
    apiClient.patch<ApiResponse<Order>>(`/seller/orders/${id}/pack`),

  markShipped: (id: string, trackingNumber?: string) =>
    apiClient.patch<ApiResponse<Order>>(`/seller/orders/${id}/ship`, { trackingNumber }),

  markDelivered: (id: string) =>
    apiClient.patch<ApiResponse<Order>>(`/seller/orders/${id}/deliver`),

  generateInvoice: (id: string) =>
    apiClient.get(`/seller/orders/${id}/invoice`, { responseType: 'blob' }),

  // ─── Admin ────────────────────────────────────────────────────────────────
  getAllOrders: (params?: FilterParams) =>
    apiClient.get<ApiResponse<PagedResponse<Order>>>('/admin/orders', { params }),

  getAdminOrderById: (id: string) =>
    apiClient.get<ApiResponse<Order>>(`/admin/orders/${id}`),
}