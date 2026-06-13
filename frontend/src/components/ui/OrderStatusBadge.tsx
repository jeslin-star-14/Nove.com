import React from 'react'
import { clsx } from 'clsx'
import {
  MdHourglassEmpty,
  MdCheckCircleOutline,
  MdThumbUpOffAlt,
  MdThumbDownOffAlt,
  MdInventory2,
  MdLocalShipping,
  MdDeliveryDining,
  MdHome,
  MdCancel,
  MdCurrencyRupee,
  MdDone,
} from 'react-icons/md'
import type { OrderStatus } from '@/types/order.types'

interface StatusConfig {
  label: string
  icon: React.ElementType
  bg: string
  text: string
  ring: string
}

const STATUS_CONFIG: Record<OrderStatus, StatusConfig> = {
  PENDING: {
    label: 'Pending',
    icon: MdHourglassEmpty,
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-600/20',
  },
  CONFIRMED: {
    label: 'Confirmed',
    icon: MdCheckCircleOutline,
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    ring: 'ring-blue-600/20',
  },
  ACCEPTED: {
    label: 'Accepted',
    icon: MdThumbUpOffAlt,
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    ring: 'ring-blue-600/20',
  },
  REJECTED: {
    label: 'Rejected',
    icon: MdThumbDownOffAlt,
    bg: 'bg-red-50',
    text: 'text-red-700',
    ring: 'ring-red-600/20',
  },
  PACKED: {
    label: 'Packed',
    icon: MdInventory2,
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    ring: 'ring-indigo-600/20',
  },
  SHIPPED: {
    label: 'Shipped',
    icon: MdLocalShipping,
    bg: 'bg-violet-50',
    text: 'text-violet-700',
    ring: 'ring-violet-600/20',
  },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    icon: MdDeliveryDining,
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    ring: 'ring-orange-600/20',
  },
  DELIVERED: {
    label: 'Delivered',
    icon: MdHome,
    bg: 'bg-green-50',
    text: 'text-green-700',
    ring: 'ring-green-600/20',
  },
  CANCELLED: {
    label: 'Cancelled',
    icon: MdCancel,
    bg: 'bg-red-50',
    text: 'text-red-700',
    ring: 'ring-red-600/20',
  },
  REFUND_INITIATED: {
    label: 'Refund Initiated',
    icon: MdCurrencyRupee,
    bg: 'bg-pink-50',
    text: 'text-pink-700',
    ring: 'ring-pink-600/20',
  },
  REFUNDED: {
    label: 'Refunded',
    icon: MdDone,
    bg: 'bg-gray-50',
    text: 'text-gray-600',
    ring: 'ring-gray-500/20',
  },
}

type BadgeSize = 'sm' | 'md' | 'lg'

interface OrderStatusBadgeProps {
  status: OrderStatus | string
  size?: BadgeSize
  showIcon?: boolean
  className?: string
}

export function OrderStatusBadge({
  status,
  size = 'md',
  showIcon = true,
  className,
}: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status as OrderStatus] ?? {
    label: status,
    icon: MdHourglassEmpty,
    bg: 'bg-gray-50',
    text: 'text-gray-600',
    ring: 'ring-gray-500/20',
  }

  const Icon = config.icon

  const sizeClasses: Record<BadgeSize, string> = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  }

  const iconSizes: Record<BadgeSize, number> = { sm: 12, md: 14, lg: 16 }

  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full ring-1',
        config.bg,
        config.text,
        config.ring,
        sizeClasses[size],
        className,
      )}
    >
      {showIcon && <Icon size={iconSizes[size]} className="shrink-0" />}
      {config.label}
    </span>
  )
}

// ─── Order tracking timeline ──────────────────────────────────────────────────
const TIMELINE_STEPS: { status: OrderStatus; label: string; icon: React.ElementType }[] = [
  { status: 'PENDING',          label: 'Order Placed',     icon: MdCheckCircleOutline },
  { status: 'CONFIRMED',        label: 'Confirmed',        icon: MdThumbUpOffAlt },
  { status: 'PACKED',           label: 'Packed',           icon: MdInventory2 },
  { status: 'SHIPPED',          label: 'Shipped',          icon: MdLocalShipping },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: MdDeliveryDining },
  { status: 'DELIVERED',        label: 'Delivered',        icon: MdHome },
]

const STATUS_ORDER: Record<string, number> = Object.fromEntries(
  TIMELINE_STEPS.map((s, i) => [s.status, i]),
)

interface OrderTrackingTimelineProps {
  currentStatus: OrderStatus | string
  timeline?: { status: OrderStatus; timestamp: string; note?: string }[]
  className?: string
}

export function OrderTrackingTimeline({
  currentStatus,
  timeline = [],
  className,
}: OrderTrackingTimelineProps) {
  const currentStep = STATUS_ORDER[currentStatus] ?? -1
  const isCancelled = currentStatus === 'CANCELLED' || currentStatus === 'REJECTED'

  if (isCancelled) {
    return (
      <div className={clsx('flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-100', className)}>
        <MdCancel size={24} className="text-red-500 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-red-700">
            Order {currentStatus === 'CANCELLED' ? 'Cancelled' : 'Rejected'}
          </p>
          {timeline.find((t) => t.status === currentStatus)?.note && (
            <p className="text-xs text-red-500 mt-0.5">
              {timeline.find((t) => t.status === currentStatus)?.note}
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={clsx('relative', className)}>
      {/* Connector line */}
      <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-secondary-100" aria-hidden="true">
        <div
          className="bg-primary-500 transition-all duration-700 ease-in-out"
          style={{
            height: `${Math.max(0, (currentStep / (TIMELINE_STEPS.length - 1)) * 100)}%`,
          }}
        />
      </div>

      <div className="space-y-6 relative">
        {TIMELINE_STEPS.map((step, i) => {
          const isCompleted = i <= currentStep
          const isCurrent   = i === currentStep
          const timelineEntry = timeline.find((t) => t.status === step.status)
          const Icon = step.icon

          return (
            <div key={step.status} className="flex items-start gap-4 pl-1">
              {/* Step indicator */}
              <div
                className={clsx(
                  'w-9 h-9 rounded-full flex items-center justify-center shrink-0 z-10 ring-4 ring-white transition-colors duration-300',
                  isCompleted
                    ? 'bg-primary-600 text-white'
                    : 'bg-secondary-100 text-secondary-400',
                  isCurrent && 'animate-pulse-soft',
                )}
              >
                <Icon size={18} />
              </div>

              {/* Step content */}
              <div className="flex-1 min-w-0 pb-1">
                <p
                  className={clsx(
                    'text-sm font-semibold',
                    isCompleted ? 'text-secondary-900' : 'text-secondary-400',
                  )}
                >
                  {step.label}
                  {isCurrent && (
                    <span className="ml-2 text-xs font-normal text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                      Current
                    </span>
                  )}
                </p>
                {timelineEntry && (
                  <p className="text-xs text-secondary-500 mt-0.5">
                    {new Date(timelineEntry.timestamp).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                )}
                {timelineEntry?.note && (
                  <p className="text-xs text-secondary-500 mt-0.5 italic">{timelineEntry.note}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}