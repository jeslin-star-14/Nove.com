import React from 'react'
import { OrderDetail } from '@/components/seller/Orders/OrderDetail'

/**
 * Route wrapper for a single order's full detail view from the
 * seller's perspective — items, customer info, delivery address,
 * payment summary, status timeline, and invoice download.
 */
export default function SellerOrderDetailPage() {
  return <OrderDetail />
}