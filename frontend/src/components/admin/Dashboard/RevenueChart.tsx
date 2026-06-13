import React, { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { clsx } from 'clsx'
import { formatCurrency, formatCompactCurrency } from '@/lib/formatters'

interface DataPoint {
  month: string
  revenue: number
  orders: number
}

interface RevenueChartProps {
  data: DataPoint[]
  isLoading?: boolean
}

type ChartType = 'area' | 'bar'
type Period    = '3m' | '6m' | '1y'

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-secondary-200 rounded-xl shadow-dropdown p-3">
      <p className="text-xs font-semibold text-secondary-700 mb-2">{label}</p>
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

export function RevenueChart({ data, isLoading }: RevenueChartProps) {
  const [chartType, setChartType] = useState<ChartType>('area')
  const [period, setPeriod]       = useState<Period>('6m')

  const sliced = period === '3m' ? data.slice(-3) : period === '6m' ? data.slice(-6) : data

  return (
    <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base font-semibold text-secondary-900">Revenue Overview</h3>
          <p className="text-xs text-secondary-500 mt-0.5">Monthly platform revenue & orders</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Period toggle */}
          <div className="flex bg-secondary-100 rounded-lg p-0.5 text-xs">
            {(['3m', '6m', '1y'] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={clsx(
                  'px-2.5 py-1 rounded-md font-medium transition-colors',
                  period === p ? 'bg-white text-secondary-900 shadow-sm' : 'text-secondary-500 hover:text-secondary-700',
                )}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
          {/* Chart type toggle */}
          <div className="flex bg-secondary-100 rounded-lg p-0.5 text-xs">
            {(['area', 'bar'] as ChartType[]).map((t) => (
              <button
                key={t}
                onClick={() => setChartType(t)}
                className={clsx(
                  'px-2.5 py-1 rounded-md font-medium transition-colors capitalize',
                  chartType === t ? 'bg-white text-secondary-900 shadow-sm' : 'text-secondary-500 hover:text-secondary-700',
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-72">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-primary-600 border-t-transparent animate-spin" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={sliced} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#db2777" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#db2777" stopOpacity={0}   />
                  </linearGradient>
                  <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={formatCompactCurrency} width={70} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#db2777" strokeWidth={2} fill="url(#revenueGrad)" dot={false} activeDot={{ r: 5 }} />
                <Area type="monotone" dataKey="orders"  stroke="#8b5cf6" strokeWidth={2} fill="url(#ordersGrad)"  dot={false} activeDot={{ r: 5 }} />
              </AreaChart>
            ) : (
              <BarChart data={sliced} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={formatCompactCurrency} width={70} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                <Bar dataKey="revenue" fill="#db2777" radius={[6, 6, 0, 0]} maxBarSize={40} />
                <Bar dataKey="orders"  fill="#8b5cf6" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}