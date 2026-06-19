import React from 'react'
import { MyReviewsList } from '@/components/customer/Reviews/ReviewForm'

export default function ReviewsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-secondary-900">My Reviews</h1>
        <p className="text-sm text-secondary-500 mt-0.5">Reviews you've submitted for purchased products</p>
      </div>
      <MyReviewsList />
    </div>
  )
}