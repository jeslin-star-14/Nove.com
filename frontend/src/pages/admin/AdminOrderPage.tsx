import React from 'react'
import { AdminOrderList } from '@/components/admin/Orders/AdminOrderList'

/**
 * Route wrapper for the platform-wide order list visible to Super Admin.
 * Shows orders across every seller with search, status filter, and
 * CSV export.
 */
export default function AdminOrdersPage() {
  return <AdminOrderList />
}