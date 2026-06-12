import apiClient from '@/lib/axios'
import type { ApiResponse } from '@/types/api.types'
import type { RazorpayPaymentResponse } from '@/lib/razorpay'

export interface CreateRazorpayOrderRequest {
  orderId: string
}

export interface RazorpayOrderResponse {
  razorpayOrderId: string
  amount: number
  currency: string
  keyId: string
}

export interface VerifyPaymentRequest extends RazorpayPaymentResponse {
  orderId: string
}

export const paymentService = {
  createRazorpayOrder: (data: CreateRazorpayOrderRequest) =>
    apiClient.post<ApiResponse<RazorpayOrderResponse>>('/customer/payments/create-order', data),

  verifyPayment: (data: VerifyPaymentRequest) =>
    apiClient.post<ApiResponse<{ verified: boolean }>>('/customer/payments/verify', data),

  getPaymentHistory: (page = 0, size = 10) =>
    apiClient.get<ApiResponse<any>>('/customer/payments/history', { params: { page, size } }),

  initiateRefund: (orderId: string, reason: string) =>
    apiClient.post<ApiResponse>(`/customer/payments/${orderId}/refund`, { reason }),

  // Seller subscription payments
  createSubscriptionOrder: (planId: string) =>
    apiClient.post<ApiResponse<RazorpayOrderResponse>>('/seller/subscriptions/payment/create', { planId }),

  verifySubscriptionPayment: (data: VerifyPaymentRequest) =>
    apiClient.post<ApiResponse>('/seller/subscriptions/payment/verify', data),

  // Admin
  getAdminPayments: (params?: any) =>
    apiClient.get<ApiResponse<any>>('/admin/payments', { params }),
}