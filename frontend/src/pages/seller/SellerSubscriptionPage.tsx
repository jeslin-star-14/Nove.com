import React from 'react'
import { SubscriptionStatus } from '@/components/seller/Subscription/SubscriptionStatus'

/**
 * Route wrapper for the seller's subscription management: current
 * plan status, days remaining, available plans to subscribe/renew,
 * and full subscription payment history.
 */
export default function SellerSubscriptionPage() {
  return <SubscriptionStatus />
}