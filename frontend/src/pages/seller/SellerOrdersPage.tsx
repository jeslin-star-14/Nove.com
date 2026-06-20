import React from 'react'
import { SellerOrderList } from '@/components/seller/Orders/SellerOrderList'

/**
 * Route wrapper for the seller's received-orders list, with inline
 * accept / reject / pack / ship action buttons per order row.
 */
export default function SellerOrdersPage() {
  return <SellerOrderList />
}