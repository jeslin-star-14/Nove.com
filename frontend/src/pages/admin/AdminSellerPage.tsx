import React from 'react'
import { SellerList } from '@/components/admin/Sellers/SellerList'

/**
 * Route wrapper for the full seller directory (all statuses).
 * For the pending-approval queue specifically, see AdminApprovalsPage.
 */
export default function AdminSellersPage() {
  return <SellerList />
}