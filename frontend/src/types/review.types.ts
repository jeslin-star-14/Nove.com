export interface Review {
  id: string
  productId: string
  productTitle: string
  productImageUrl?: string
  userId: string
  userName: string
  userAvatar?: string
  rating: number
  title?: string
  comment: string
  verifiedPurchase: boolean
  images?: string[]
  helpfulCount: number
  isEditable: boolean
  createdAt: string
  updatedAt: string
}

export interface ReviewRequest {
  productId: string
  orderId: string
  rating: number
  title?: string
  comment: string
  images?: string[]
}

export interface ReviewSummary {
  averageRating: number
  totalReviews: number
  ratingBreakdown: Record<1 | 2 | 3 | 4 | 5, number>
  verifiedPurchaseCount: number
}