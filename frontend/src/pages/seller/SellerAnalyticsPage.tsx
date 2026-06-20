import React from 'react'
import { SalesChart } from '@/components/seller/Analytics/SalesChart'

/**
 * Route wrapper for the seller's sales analytics: revenue trend,
 * order-status breakdown, and top-selling products over a selectable
 * time period (1M / 3M / 6M / 1Y).
 */
export default function SellerAnalyticsPage() {
  return <SalesChart />
}