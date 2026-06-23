import React, { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { clsx } from 'clsx'
import { MdTrendingUp, MdDownload } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { SectionLoader } from '@/components/ui/Spinner'
import { useSellerAnalytics } from '@/hooks/useSellerDashboard'
import { formatCurrency, formatCompactCurrency } from '@/lib/formatters'
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge'

const PIE_COLORS = ['#963829', '#bd9361', '#7a2920', '#dcab47', '#5c2d28', '#a07641', '#3d1410']

type Period = '1m' | '3m' | '6m' | '1y'

const PERIOD_OPTIONS: { label: string; value: Period }[] = [
  { label: '1M', value: '1m' },
  { label: '3M', value: '3m' },
  { label: '6M', value: '6m' },
  { label: '1Y', value: '1y' },
]

const RevenueTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-secondary-200 rounded-xl shadow-dropdown p-3">
      <p className="text-xs font-semibold text-secondary-700 mb-1.5">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2 text-xs">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: entry.color }} />
          <span className="text-secondary-600 capitalize">{entry.name}:</span>
          <span className="font-semibold text-secondary-900">
            {entry.name === 'revenue' ? formatCurrency(entry.value) : entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export function SalesChart() {
  const [period, setPeriod] = useState<Period>('6m')
  const { data: analytics, isLoading } = useSellerAnalytics(period)

  if (isLoading) return <SectionLoader message="Loading analytics…" />

  const totalRevenue = analytics?.monthlySales?.reduce((acc, m) => acc + m.revenue, 0) ?? 0
  const totalOrders  = analytics?.monthlySales?.reduce((acc, m) => acc + m.orders, 0) ?? 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">Sales Analytics</h1>
          <p className="text-sm text-secondary-500 mt-0.5">Track your store's performance over time</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-secondary-100 rounded-lg p-0.5 text-xs">
            {PERIOD_OPTIONS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={clsx(
                  'px-3 py-1.5 rounded-md font-medium transition-colors',
                  period === p.value ? 'bg-white text-secondary-900 shadow-sm' : 'text-secondary-500 hover:text-secondary-700',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" icon={<MdDownload size={16} />}>Export</Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: formatCompactCurrency(totalRevenue) },
          { label: 'Total Orders',  value: String(totalOrders) },
          { label: 'Avg Order Value', value: formatCurrency(totalOrders ? totalRevenue / totalOrders : 0) },
          { label: 'Products Sold', value: String(analytics?.topProducts?.reduce((a, p) => a + p.totalSold, 0) ?? 0) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4">
            <p className="text-xl font-bold text-secondary-900">{value}</p>
            <p className="text-xs text-secondary-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Revenue trend */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-semibold text-secondary-900">Revenue & Order Trend</h3>
          <div className="flex items-center gap-1.5 text-xs text-success-600 font-medium bg-success-50 px-2.5 py-1 rounded-full">
            <MdTrendingUp size={14} /> Growing
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics?.monthlySales ?? []} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="salesRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#963829" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#963829" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={formatCompactCurrency} width={64} />
              <Tooltip content={<RevenueTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Area type="monotone" dataKey="revenue" name="revenue" stroke="#963829" strokeWidth={2.5} fill="url(#salesRevGrad)" dot={false} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Order status breakdown */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
          <h3 className="text-base font-semibold text-secondary-900 mb-4">Order Status Breakdown</h3>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="60%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.orderStatusBreakdown ?? []}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {(analytics?.orderStatusBreakdown ?? []).map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number, n: string) => [`${v} orders`, n]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {(analytics?.orderStatusBreakdown ?? []).map((item, i) => (
                <div key={item.status} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-secondary-600 flex-1">{item.status}</span>
                  <span className="font-semibold text-secondary-900">{item.percentage.toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top products bar chart */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
          <h3 className="text-base font-semibold text-secondary-900 mb-4">Top Products by Revenue</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(analytics?.topProducts ?? []).slice(0, 6)} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={formatCompactCurrency} />
                <YAxis
                  type="category"
                  dataKey="productName"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                  width={100}
                  tickFormatter={(v: string) => v.length > 14 ? `${v.slice(0, 14)}…` : v}
                />
                <Tooltip formatter={(v: number) => [formatCurrency(v), 'Revenue']} />
                <Bar dataKey="totalRevenue" fill="#963829" radius={[0, 6, 6, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent orders table */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
        <h3 className="text-base font-semibold text-secondary-900 mb-4">Order Trends</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary-100">
                <th className="text-left py-2.5 px-3 text-xs font-semibold text-secondary-500 uppercase">Order</th>
                <th className="text-left py-2.5 px-3 text-xs font-semibold text-secondary-500 uppercase">Customer</th>
                <th className="text-right py-2.5 px-3 text-xs font-semibold text-secondary-500 uppercase">Amount</th>
                <th className="text-left py-2.5 px-3 text-xs font-semibold text-secondary-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-50">
              {(analytics?.recentOrders ?? []).slice(0, 8).map((o) => (
                <tr key={o.orderId}>
                  <td className="py-2.5 px-3 font-medium text-secondary-900">#{o.orderCode}</td>
                  <td className="py-2.5 px-3 text-secondary-600">{o.customerName}</td>
                  <td className="py-2.5 px-3 text-right font-semibold text-secondary-900">{formatCurrency(o.amount)}</td>
                  <td className="py-2.5 px-3"><OrderStatusBadge status={o.status as any} size="sm" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}