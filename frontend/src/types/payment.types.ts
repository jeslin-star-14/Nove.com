import type { PaymentMethod, PaymentStatus } from './order.types'

// ─── Payment entity ───────────────────────────────────────────────────────────
export interface Payment {
  id: string
  orderId: string
  orderCode: string
  userId: string
  userName: string
  amount: number
  currency: string
  method: PaymentMethod
  status: PaymentStatus
  razorpayOrderId?: string
  razorpayPaymentId?: string
  razorpaySignature?: string
  failureReason?: string
  refundAmount?: number
  refundId?: string
  refundedAt?: string
  paidAt?: string
  createdAt: string
  updatedAt: string
}

// ─── Razorpay DTOs ────────────────────────────────────────────────────────────
export interface RazorpayOrderDTO {
  razorpayOrderId: string
  amount: number          // in paise
  currency: string
  keyId: string
  orderId: string         // internal platform order id
  orderCode: string
}

export interface PaymentVerificationRequest {
  orderId: string
  razorpayOrderId: string
  razorpayPaymentId: string
  razorpaySignature: string
}

export interface PaymentVerificationResponse {
  verified: boolean
  paymentId: string
  orderId: string
}

// ─── Subscription payment ─────────────────────────────────────────────────────
export interface SubscriptionPaymentRequest {
  planId: string
}

export interface SubscriptionPaymentResponse {
  razorpayOrderId: string
  amount: number
  currency: string
  keyId: string
  planId: string
  planName: string
}

// ─── Refund ───────────────────────────────────────────────────────────────────
export interface RefundRequest {
  orderId: string
  reason: string
  amount?: number     // partial refund; omit for full refund
}

export interface RefundResponse {
  refundId: string
  amount: number
  status: string
  processedAt: string
}

// ─── Admin payment summary ────────────────────────────────────────────────────
export interface PaymentSummary {
  totalCollected: number
  totalRefunded: number
  netRevenue: number
  transactionCount: number
  failedCount: number
  successRate: number
}