import React from 'react'
import { ReportGenerator } from '@/components/admin/Reports/ReportGenerator'

/**
 * Route wrapper for generating and downloading platform reports:
 * revenue, product sales, customer growth, subscriptions, and
 * blocked-seller statistics, exportable as PDF / CSV / Excel.
 */
export default function AdminReportsPage() {
  return <ReportGenerator />
}