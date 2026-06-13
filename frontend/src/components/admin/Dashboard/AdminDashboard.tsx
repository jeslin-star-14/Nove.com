import React from 'react'
import {
  MdAttachMoney, MdStorefront, MdPeople, MdInventory,
  MdShoppingCart, MdPendingActions, MdCheckCircle, MdBlock,
} from 'react-icons/md'
import { StatsCard } from './StatsCard'
import { RevenueChart } from './RevenueChart'
import { useAdminDashboardStats, useAdminAnalytics, useAllSellers } from '@/hooks/useAdminDashboard'
import { SectionLoader } from '@/components/ui/Spinner'
import { SellerStatusBadge } from '@/components/ui/Badge'
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge'
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/formatters'
import { Link } from 'react-router-dom'

export function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useAdminDashboardStats()
  const { data: analytics, isLoading: analyticsLoading } = useAdminAnalytics()

  if (statsLoading) return <SectionLoader message="Loading dashboard…" />

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Platform Overview</h1>
        <p className="mt-1 text-sm text-secondary-500">Welcome back, Super Admin. Here's what's happening today.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Revenue"    value={stats?.totalRevenue ?? 0}    type="currency" change={stats?.revenueGrowth}  icon={MdAttachMoney} iconBg="bg-primary-50"  iconColor="text-primary-600" />
        <StatsCard title="Total Sellers"    value={stats?.totalSellers ?? 0}    type="number"   icon={MdStorefront}             iconBg="bg-blue-50"    iconColor="text-blue-600" />
        <StatsCard title="Total Customers"  value={stats?.totalCustomers ?? 0}  type="number"   change={stats?.revenueGrowth}   icon={MdPeople}        iconBg="bg-violet-50"  iconColor="text-violet-600" />
        <StatsCard title="Total Products"   value={stats?.totalProducts ?? 0}   type="number"   icon={MdInventory}              iconBg="bg-amber-50"   iconColor="text-amber-600" />
        <StatsCard title="Total Orders"     value={stats?.totalOrders ?? 0}     type="number"   change={stats?.orderGrowth}     icon={MdShoppingCart}  iconBg="bg-teal-50"    iconColor="text-teal-600" />
        <StatsCard title="Pending Approvals" value={stats?.pendingSellerApprovals ?? 0} type="number" icon={MdPendingActions} iconBg="bg-orange-50" iconColor="text-orange-600" description="Sellers awaiting review" />
        <StatsCard title="Active Sellers"   value={stats?.activeSellers ?? 0}   type="number"   icon={MdCheckCircle}           iconBg="bg-green-50"   iconColor="text-green-600" />
        <StatsCard title="Blocked Sellers"  value={stats?.blockedSellers ?? 0}  type="number"   icon={MdBlock}                 iconBg="bg-red-50"     iconColor="text-red-600" />
      </div>

      {/* Revenue chart */}
      <RevenueChart data={analytics?.monthlySales ?? []} isLoading={analyticsLoading} />

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top sellers */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-secondary-900">Top Sellers</h3>
            <Link to="/admin/sellers" className="text-xs text-primary-600 hover:text-primary-700 font-medium">View all →</Link>
          </div>
          <div className="space-y-3">
            {(analytics?.topSellers ?? []).slice(0, 5).map((seller, i) => (
              <div key={seller.sellerId} className="flex items-center gap-3">
                <span className="w-6 text-xs font-bold text-secondary-400">#{i + 1}</span>
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold shrink-0">
                  {seller.shopName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary-900 truncate">{seller.shopName}</p>
                  <p className="text-xs text-secondary-500">{seller.orders} orders</p>
                </div>
                <span className="text-sm font-semibold text-secondary-900">{formatCurrency(seller.revenue)}</span>
              </div>
            ))}
            {!analytics?.topSellers?.length && (
              <p className="text-sm text-secondary-400 text-center py-6">No data yet</p>
            )}
          </div>
        </div>

        {/* Recent activity */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-secondary-900">Recent Activity</h3>
            <Link to="/admin/activity-logs" className="text-xs text-primary-600 hover:text-primary-700 font-medium">View all →</Link>
          </div>
          <div className="space-y-3">
            {(analytics?.recentActivity ?? []).slice(0, 6).map((log) => (
              <div key={log.id} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary-500 mt-2 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-secondary-700 line-clamp-1">{log.description}</p>
                  <p className="text-xs text-secondary-400 mt-0.5">{formatRelativeTime(log.createdAt)}</p>
                </div>
              </div>
            ))}
            {!analytics?.recentActivity?.length && (
              <p className="text-sm text-secondary-400 text-center py-6">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}