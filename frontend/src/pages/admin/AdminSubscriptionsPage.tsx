import React, { useState } from 'react'
import { SubscriptionPlans } from '@/components/admin/Subscriptions/SubscriptionPlans'
import { SellerSubscriptionAdmin } from '@/components/admin/Subscriptions/SellerSubscription'

export default function AdminSubscriptionsPage() {
  const [tab, setTab] = useState<'plans' | 'sellers'>('sellers')

  return (
    <div className="space-y-5">
      <div className="flex gap-1 bg-secondary-100 rounded-lg p-1 w-fit">
        <button
          onClick={() => setTab('sellers')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${tab === 'sellers' ? 'bg-white shadow-sm text-secondary-900' : 'text-secondary-500'}`}
        >
          Seller Subscriptions
        </button>
        <button
          onClick={() => setTab('plans')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${tab === 'plans' ? 'bg-white shadow-sm text-secondary-900' : 'text-secondary-500'}`}
        >
          Manage Plans
        </button>
      </div>
      {tab === 'sellers' ? <SellerSubscriptionAdmin /> : <SubscriptionPlans />}
    </div>
  )
}