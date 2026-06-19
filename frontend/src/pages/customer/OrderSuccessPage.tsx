import React from 'react'
import { Link, useLocation, Navigate } from 'react-router-dom'
import { MdCheckCircle, MdReceiptLong, MdShoppingBag } from 'react-icons/md'
import { Button } from '@/components/ui/Button'

interface LocationState {
  orderId: string
  orderCode: string
}

export default function OrderSuccessPage() {
  const location = useLocation()
  const state = location.state as LocationState | undefined

  if (!state?.orderCode) {
    return <Navigate to="/customer/orders" replace />
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-success-50 flex items-center justify-center mx-auto mb-6 animate-bounce-soft">
          <MdCheckCircle size={40} className="text-success-600" />
        </div>
        <h1 className="text-2xl font-bold text-secondary-900">Order Placed Successfully!</h1>
        <p className="text-sm text-secondary-500 mt-2">
          Thank you for shopping with us. Your order <strong className="text-secondary-700">#{state.orderCode}</strong> has been confirmed.
        </p>
        <p className="text-sm text-secondary-500 mt-1">
          A confirmation email has been sent to your registered email address.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          <Link to={`/customer/orders/${state.orderId}`}>
            <Button variant="outline" icon={<MdReceiptLong size={18} />}>Track Order</Button>
          </Link>
          <Link to="/products">
            <Button icon={<MdShoppingBag size={18} />}>Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}