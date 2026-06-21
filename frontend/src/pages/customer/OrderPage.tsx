import React from 'react'
import { OrderHistory } from '@/components/customer/Orders/OrderHistory'

/**
 * Route wrapper for the customer's full order history with search,
 * status filtering, pagination, and invoice download per order.
 */
export default function OrdersPage() {
  return <OrderHistory />
}