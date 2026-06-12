import apiClient from '@/lib/axios'
import type { ApiResponse, PagedResponse } from '@/types/api.types'
import type { Review, ReviewRequest, ReviewSummary } from '@/types/review.types'

export const reviewService = {
  getProductReviews: (productId: string, page = 0, size = 10) =>
    apiClient.get<ApiResponse<PagedResponse<Review>>>(`/public/products/${productId}/reviews`, {
      params: { page, size },
    }),

  getProductReviewSummary: (productId: string) =>
    apiClient.get<ApiResponse<ReviewSummary>>(`/public/products/${productId}/reviews/summary`),

  submitReview: (data: ReviewRequest) =>
    apiClient.post<ApiResponse<Review>>('/customer/reviews', data),

  updateReview: (reviewId: string, data: Partial<ReviewRequest>) =>
    apiClient.put<ApiResponse<Review>>(`/customer/reviews/${reviewId}`, data),

  deleteReview: (reviewId: string) =>
    apiClient.delete<ApiResponse>(`/customer/reviews/${reviewId}`),

  getMyReviews: (page = 0, size = 10) =>
    apiClient.get<ApiResponse<PagedResponse<Review>>>('/customer/reviews', {
      params: { page, size },
    }),

  markHelpful: (reviewId: string) =>
    apiClient.post<ApiResponse>(`/customer/reviews/${reviewId}/helpful`),
}