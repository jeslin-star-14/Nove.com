import React from 'react'
import { AdminDashboard } from '@/components/admin/Dashboard/AdminDashboard'

/**
 * Route wrapper for the Super Admin dashboard.
 * Delegates all rendering to the AdminDashboard feature component,
 * which fetches platform stats, revenue charts, and recent activity.
 */
export default function AdminDashboardPage() {
  return <AdminDashboard />
}