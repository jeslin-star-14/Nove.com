import React from 'react'
import { clsx } from 'clsx'
import { MdTrendingUp, MdTrendingDown } from 'react-icons/md'
import { formatCompactCurrency, formatCompactNumber, formatPercent } from '@/lib/formatters'

type MetricType = 'currency' | 'number' | 'percent'

interface StatsCardProps {
  title: string
  value: number
  type?: MetricType
  change?: number          // percentage change vs previous period
  changePeriod?: string    // e.g. "vs last month"
  icon: React.ElementType
  iconBg?: string
  iconColor?: string
  description?: string
  className?: string
}

export function StatsCard({
  title, value, type = 'number', change, changePeriod = 'vs last month',
  icon: Icon, iconBg = 'bg-primary-50', iconColor = 'text-primary-600',
  description, className,
}: StatsCardProps) {
  const formatted =
    type === 'currency' ? formatCompactCurrency(value) :
    type === 'percent'  ? `${value.toFixed(1)}%`       :
    formatCompactNumber(value)

  const isPositive = (change ?? 0) >= 0

  return (
    <div className={clsx('bg-white rounded-2xl border border-secondary-200 p-5 shadow-card hover:shadow-card-hover transition-shadow duration-200', className)}>
      <div className="flex items-start justify-between">
        <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center', iconBg)}>
          <Icon size={22} className={iconColor} />
        </div>

        {change !== undefined && (
          <div className={clsx(
            'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full',
            isPositive ? 'bg-success-50 text-success-700' : 'bg-danger-50 text-danger-600',
          )}>
            {isPositive ? <MdTrendingUp size={14} /> : <MdTrendingDown size={14} />}
            {Math.abs(change).toFixed(1)}%
          </div>
        )}
      </div>

      <div className="mt-4">
        <p className="text-2xl font-bold text-secondary-900 tracking-tight">{formatted}</p>
        <p className="mt-1 text-sm font-medium text-secondary-600">{title}</p>
        {description && <p className="mt-0.5 text-xs text-secondary-400">{description}</p>}
        {change !== undefined && (
          <p className="mt-1 text-xs text-secondary-400">
            <span className={isPositive ? 'text-success-600' : 'text-danger-500'}>
              {isPositive ? '↑' : '↓'} {Math.abs(change).toFixed(1)}%
            </span>{' '}
            {changePeriod}
          </p>
        )}
      </div>
    </div>
  )
}