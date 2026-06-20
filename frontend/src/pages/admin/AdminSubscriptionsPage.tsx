import React, { useState } from 'react'
import { SubscriptionPlans } from '@/components/admin/Subscriptions/SubscriptionPlans'
import { SellerSubscriptionAdmin } from '@/components/admin/Subscriptions/SellerSubscription'

/**
 * Route wrapper hosting two tabs:
 *  - Seller Subscriptions: view/waive every seller's current subscription
 *  - Manage Plans: create/edit/delete the subscription plans sellers choose from
 */
export default function AdminSubscriptionsPage() {
  const [tab, setTab] = useState<'plans' | 'sellers'>('sellers')

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-secondary-900">Subscriptions</h1>
        <p className="text-sm text-secondary-500 mt-0.5">
          Manage seller subscription plans and monitor active subscriptions
        </p>
      </div>

      <div className="flex gap-1 bg-secondary-100 rounded-lg p-1 w-fit">
        <button
          onClick={() => setTab('sellers')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
            tab === 'sellers' ? 'bg-white shadow-sm text-secondary-900' : 'text-secondary-500'
          }`}
        >
          Seller Subscriptions
        </button>
        <button
          onClick={() => setTab('plans')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
            tab === 'plans' ? 'bg-white shadow-sm text-secondary-900' : 'text-secondary-500'
          }`}
        >
          Manage Plans
        </button>
      </div>

      {tab === 'sellers' ? <SellerSubscriptionAdmin /> : <SubscriptionPlans />}
    </div>
  )
}