import React from 'react'
import { Link } from 'react-router-dom'
import { MdAttachMoney, MdShoppingCart, MdInventory, MdPeople, MdTrendingUp, MdAdd, MdWarning } from 'react-icons/md'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { StatsCard } from '@/components/admin/Dashboard/StatsCard'
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge'
import { Button } from '@/components/ui/Button'
import { SectionLoader } from '@/components/ui/Spinner'
import { useSellerDashboardStats, useSellerAnalytics, useMySubscription } from '@/hooks/useSellerDashboard'
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/formatters'
import { useAuthStore } from '@/store/authStore'

export function SellerDashboard() {
  const { user }                                    = useAuthStore()
  const { data: stats, isLoading }                  = useSellerDashboardStats()
  const { data: analytics }                         = useSellerAnalytics('6m')
  const { data: subscription }                      = useMySubscription()

  if (isLoading) return <SectionLoader message="Loading dashboard…" />

  const isExpiringSoon = subscription && subscription.daysRemaining <= 7 && !subscription.isExpired
  const isExpired      = subscription?.isExpired

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">
            Welcome back, {user?.fullName.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-secondary-500 mt-0.5">Here's your shop performance at a glance.</p>
        </div>
        <Link to="/seller/products/new">
          <Button icon={<MdAdd size={18} />}>Add Product</Button>
        </Link>
      </div>

      {/* Subscription alert */}
      {(isExpired || isExpiringSoon) && (
        <div className={`rounded-2xl border p-4 flex items-start gap-3 ${isExpired ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
          <MdWarning size={22} className={isExpired ? 'text-red-500' : 'text-amber-500'} />
          <div className="flex-1">
            <p className={`text-sm font-semibold ${isExpired ? 'text-red-700' : 'text-amber-700'}`}>
              {isExpired ? 'Subscription Expired — Your products are now hidden' : `Subscription expires in ${subscription!.daysRemaining} day${subscription!.daysRemaining > 1 ? 's' : ''}`}
            </p>
            <p className={`text-xs mt-0.5 ${isExpired ? 'text-red-600' : 'text-amber-600'}`}>
              Renew now to keep selling on FashionHub.
            </p>
          </div>
          <Link to="/seller/subscription">
            <Button size="sm" variant={isExpired ? 'danger' : 'warning'}>Renew Now</Button>
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Revenue"   value={stats?.totalRevenue ?? 0}   type="currency" change={stats?.revenueGrowth} icon={MdAttachMoney} iconBg="bg-primary-50"  iconColor="text-primary-600" />
        <StatsCard title="Total Orders"    value={stats?.totalOrders ?? 0}    type="number"   change={stats?.orderGrowth}   icon={MdShoppingCart} iconBg="bg-blue-50"   iconColor="text-blue-600" />
        <StatsCard title="Active Products" value={stats?.activeProducts ?? 0} type="number"                                 icon={MdInventory}    iconBg="bg-amber-50"  iconColor="text-amber-600" />
        <StatsCard title="Customers"       value={stats?.totalCustomers ?? 0} type="number"                                 icon={MdPeople}       iconBg="bg-violet-50" iconColor="text-violet-600" />
      </div>

      {/* Revenue chart */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-semibold text-secondary-900">Revenue Trend (6 Months)</h3>
          <div className="flex items-center gap-1.5 text-xs text-success-600 font-medium bg-success-50 px-2.5 py-1 rounded-full">
            <MdTrendingUp size={14} /> +{stats?.revenueGrowth?.toFixed(1) ?? 0}% growth
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics?.monthlySales ?? []} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="sellerRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#db2777" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#db2777" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} width={52} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#db2777" strokeWidth={2.5} fill="url(#sellerRevGrad)" dot={false} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent orders */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-secondary-900">Recent Orders</h3>
            <Link to="/seller/orders" className="text-xs text-primary-600 hover:text-primary-700 font-medium">View all →</Link>
          </div>
          <div className="space-y-3">
            {(analytics?.recentOrders ?? []).slice(0, 5).map((order) => (
              <Link key={order.orderId} to={`/seller/orders/${order.orderId}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary-50 transition-colors group">
                <div>
                  <p className="text-sm font-medium text-secondary-900 group-hover:text-primary-600">#{order.orderCode}</p>
                  <p className="text-xs text-secondary-500">{order.customerName} · {formatRelativeTime(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-secondary-900">{formatCurrency(order.amount)}</p>
                  <OrderStatusBadge status={order.status as any} size="sm" />
                </div>
              </Link>
            ))}
            {!analytics?.recentOrders?.length && (
              <p className="text-sm text-secondary-400 text-center py-6">No orders yet.</p>
            )}
          </div>
        </div>

        {/* Top products */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-secondary-900">Top Products</h3>
            <Link to="/seller/products" className="text-xs text-primary-600 hover:text-primary-700 font-medium">View all →</Link>
          </div>
          <div className="space-y-3">
            {(analytics?.topProducts ?? []).slice(0, 5).map((p, i) => (
              <div key={p.productId} className="flex items-center gap-3">
                <span className="w-5 text-xs font-bold text-secondary-400">#{i + 1}</span>
                <div className="w-10 h-10 rounded-xl bg-secondary-100 shrink-0 overflow-hidden">
                  {p.imageUrl ? <img src={p.imageUrl} alt={p.productName} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg">👗</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary-900 truncate">{p.productName}</p>
                  <p className="text-xs text-secondary-500">{p.totalSold} sold</p>
                </div>
                <span className="text-sm font-semibold text-secondary-900">{formatCurrency(p.totalRevenue)}</span>
              </div>
            ))}
            {!analytics?.topProducts?.length && (
              <p className="text-sm text-secondary-400 text-center py-6">No sales data yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}