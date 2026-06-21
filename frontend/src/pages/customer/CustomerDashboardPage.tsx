import React from 'react'
import { CustomerDashboard } from '@/components/customer/Dashboard/CustomerDashboard'

/**
 * Route wrapper for the customer's account home: quick links to
 * orders/wishlist/addresses/reviews, active order tracking, and
 * recent order history.
 */
export default function CustomerDashboardPage() {
  return <CustomerDashboard />
}