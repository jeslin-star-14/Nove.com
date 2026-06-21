import React from 'react'
import { OrderTracking } from '@/components/customer/Orders/OrderTracking'

/**
 * Route wrapper for a single order's tracking view from the customer's
 * perspective — live status timeline, items grouped by seller with
 * "Sold By" links, delivery address, and cancellation action.
 */
export default function OrderDetailPage() {
  return <OrderTracking />
}