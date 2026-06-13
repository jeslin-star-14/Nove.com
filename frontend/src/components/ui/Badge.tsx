import React from 'react'
import { clsx } from 'clsx'
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS, SELLER_STATUS_COLORS, SELLER_STATUS_LABELS } from '@/lib/constants'

type BadgeVariant = 'default' | 'primary' | 'success' | 'danger' | 'warning' | 'info' | 'secondary'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  size?: 'sm' | 'md'
  dot?: boolean
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default:   'bg-secondary-100 text-secondary-700',
  primary:   'bg-primary-100 text-primary-800',
  success:   'bg-success-50 text-success-700 ring-1 ring-success-600/20',
  danger:    'bg-danger-50 text-danger-700 ring-1 ring-danger-600/20',
  warning:   'bg-accent-50 text-accent-800 ring-1 ring-accent-600/20',
  info:      'bg-info-50 text-info-700 ring-1 ring-info-600/20',
  secondary: 'bg-secondary-100 text-secondary-600',
}

const dotColors: Record<BadgeVariant, string> = {
  default:   'bg-secondary-400',
  primary:   'bg-primary-500',
  success:   'bg-success-500',
  danger:    'bg-danger-500',
  warning:   'bg-accent-500',
  info:      'bg-info-500',
  secondary: 'bg-secondary-400',
}

export function Badge({ children, variant = 'default', size = 'md', dot = false, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 font-medium rounded-full',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs',
        variantClasses[variant],
        className,
      )}
    >
      {dot && <span className={clsx('w-1.5 h-1.5 rounded-full', dotColors[variant])} />}
      {children}
    </span>
  )
}

// ─── Specialised status badges ────────────────────────────────────────────────
export function OrderStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        ORDER_STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-800',
      )}
    >
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  )
}

export function SellerStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        SELLER_STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-800',
      )}
    >
      {SELLER_STATUS_LABELS[status] ?? status}
    </span>
  )
}