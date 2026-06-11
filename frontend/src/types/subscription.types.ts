export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'WAIVED' | 'PENDING'

export interface SubscriptionPlan {
  id: string
  name: string
  description?: string
  monthlyPrice: number
  features: string[]
  isActive: boolean
  createdAt: string
}

export interface SellerSubscription {
  id: string
  sellerId: string
  sellerShopName: string
  planId: string
  planName: string
  amount: number
  status: SubscriptionStatus
  startDate: string
  endDate: string
  gracePeriodEndDate?: string
  paymentId?: string
  isWaived: boolean
  waivedReason?: string
  daysRemaining: number
  isExpired: boolean
  isInGracePeriod: boolean
  createdAt: string
}

export interface SubscriptionPlanRequest {
  name: string
  description?: string
  monthlyPrice: number
  features: string[]
}