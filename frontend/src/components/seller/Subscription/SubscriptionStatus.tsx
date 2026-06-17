import React, { useState } from 'react'
import {
  MdCardMembership, MdCheckCircle, MdWarning, MdBlock,
  MdHistory, MdPayment, MdAutoRenew,
} from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { SectionLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useMySubscription, useSubscriptionPlans, useSubscriptionHistory } from '@/hooks/useSellerDashboard'
import { paymentService } from '@/services/paymentService'
import { subscriptionService } from '@/services/subscriptionService'
import { useRazorpay } from '@/hooks/useRazorpay'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { clsx } from 'clsx'
import type { SubscriptionPlan } from '@/types/subscription.types'

const statusConfig = {
  ACTIVE:    { color: 'text-success-700 bg-success-50 border-success-200', icon: MdCheckCircle, iconColor: 'text-success-600', label: 'Active' },
  EXPIRED:   { color: 'text-danger-700 bg-danger-50 border-danger-200',    icon: MdBlock,       iconColor: 'text-danger-600',  label: 'Expired' },
  WAIVED:    { color: 'text-info-700 bg-info-50 border-blue-200',          icon: MdCheckCircle, iconColor: 'text-blue-500',    label: 'Waived' },
  PENDING:   { color: 'text-amber-700 bg-amber-50 border-amber-200',       icon: MdWarning,     iconColor: 'text-amber-500',   label: 'Pending' },
  CANCELLED: { color: 'text-secondary-600 bg-secondary-50 border-secondary-200', icon: MdBlock, iconColor: 'text-secondary-400', label: 'Cancelled' },
}

export function SubscriptionStatus() {
  const { data: subscription, isLoading: subLoading } = useMySubscription()
  const { data: plans = [],   isLoading: plansLoading } = useSubscriptionPlans()
  const { data: history }                               = useSubscriptionHistory()
  const { pay, processing }                             = useRazorpay()
  const [planModal, setPlanModal]                       = useState(false)
  const [paying, setPaying]                             = useState<string | null>(null)

  if (subLoading || plansLoading) return <SectionLoader message="Loading subscription…" />

  const cfg = subscription ? statusConfig[subscription.status] ?? statusConfig.PENDING : null

  const handleRenew = async (plan: SubscriptionPlan) => {
    setPaying(plan.id)
    try {
      const { data } = await paymentService.createSubscriptionOrder({ orderId: plan.id })
      const rzpData  = data.data

      await pay({
        orderId:       plan.id,
        orderCode:     `SUB-${plan.id.slice(-8).toUpperCase()}`,
        onSuccess: async (paymentId) => {
          // Backend verifies and activates subscription
          setPlanModal(false)
          window.location.reload()
        },
        onFailure: () => setPaying(null),
      })
    } catch {
      setPaying(null)
    }
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-secondary-900">Subscription</h1>
        <p className="text-sm text-secondary-500 mt-0.5">Manage your FashionHub seller subscription</p>
      </div>

      {/* Current subscription card */}
      {subscription ? (
        <div className={clsx('rounded-2xl border-2 p-6', cfg?.color)}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              {cfg && <cfg.icon size={28} className={cfg.iconColor} />}
              <div>
                <p className="text-lg font-bold">{subscription.planName}</p>
                <p className="text-sm opacity-80">{cfg?.label} Subscription</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{subscription.isWaived ? 'Free' : formatCurrency(subscription.amount)}</p>
              {!subscription.isWaived && <p className="text-xs opacity-70">per month</p>}
            </div>
          </div>

          {/* Progress bar */}
          {subscription.status === 'ACTIVE' && !subscription.isWaived && (
            <div className="mt-5">
              <div className="flex justify-between text-xs mb-1.5 opacity-80">
                <span>Valid from {formatDate(subscription.startDate)}</span>
                <span>Expires {formatDate(subscription.endDate)}</span>
              </div>
              <div className="h-2 bg-white/40 rounded-full overflow-hidden">
                <div
                  className="h-full bg-current rounded-full transition-all"
                  style={{ width: `${Math.max(5, (subscription.daysRemaining / 30) * 100)}%` }}
                />
              </div>
              <p className="text-xs opacity-80 mt-1.5 text-center">
                {subscription.daysRemaining} day{subscription.daysRemaining !== 1 ? 's' : ''} remaining
              </p>
            </div>
          )}

          {subscription.status === 'WAIVED' && (
            <div className="mt-4 text-sm opacity-80">
              Your subscription fee has been waived by the platform admin. No payment required.
            </div>
          )}

          {(subscription.isExpired || subscription.status === 'EXPIRED') && (
            <div className="mt-4 p-3 bg-white/50 rounded-xl">
              <p className="text-sm font-medium">⚠ Your subscription has expired. Renew now to restore access.</p>
            </div>
          )}

          {subscription.daysRemaining <= 7 && subscription.status === 'ACTIVE' && (
            <div className="mt-4 flex items-center gap-3">
              <p className="text-sm flex-1">Renew early to avoid service interruption.</p>
              <Button size="sm" variant="secondary" icon={<MdAutoRenew size={16} />} onClick={() => setPlanModal(true)}>
                Renew Now
              </Button>
            </div>
          )}

          {subscription.status === 'EXPIRED' && (
            <div className="mt-4">
              <Button fullWidth icon={<MdPayment size={18} />} variant="secondary" onClick={() => setPlanModal(true)}>
                Renew Subscription
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border-2 border-dashed border-secondary-300 p-8 text-center">
          <MdCardMembership size={40} className="mx-auto text-secondary-300 mb-3" />
          <p className="text-base font-semibold text-secondary-700">No Active Subscription</p>
          <p className="text-sm text-secondary-500 mt-1 mb-5">Subscribe to a plan to start selling on FashionHub.</p>
          <Button icon={<MdCardMembership size={18} />} onClick={() => setPlanModal(true)}>Choose a Plan</Button>
        </div>
      )}

      {/* Available plans */}
      <div>
        <h2 className="text-base font-semibold text-secondary-900 mb-3">Available Plans</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {plans.map((plan) => (
            <div key={plan.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-secondary-900">{plan.name}</h3>
                <span className="text-xl font-bold text-primary-600">{formatCurrency(plan.monthlyPrice)}<span className="text-sm font-normal text-secondary-500">/mo</span></span>
              </div>
              {plan.description && <p className="text-xs text-secondary-500 mb-3">{plan.description}</p>}
              <ul className="space-y-1.5 mb-4">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-secondary-700">
                    <MdCheckCircle size={14} className="text-success-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                size="sm"
                fullWidth
                variant={subscription?.planId === plan.id ? 'outline' : 'primary'}
                loading={paying === plan.id && processing}
                onClick={() => handleRenew(plan)}
              >
                {subscription?.planId === plan.id ? 'Renew this Plan' : 'Subscribe'}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* History */}
      {history?.content && history.content.length > 0 && (
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-secondary-100">
            <MdHistory size={18} className="text-secondary-500" />
            <h3 className="text-sm font-semibold text-secondary-900">Subscription History</h3>
          </div>
          <div className="divide-y divide-secondary-100">
            {history.content.slice(0, 8).map((sub) => (
              <div key={sub.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-secondary-900">{sub.planName}</p>
                  <p className="text-xs text-secondary-500">{formatDate(sub.startDate)} → {formatDate(sub.endDate)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{sub.isWaived ? 'Waived' : formatCurrency(sub.amount)}</p>
                  <Badge variant={sub.status === 'ACTIVE' ? 'success' : sub.status === 'EXPIRED' ? 'danger' : 'secondary'} size="sm">
                    {sub.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}