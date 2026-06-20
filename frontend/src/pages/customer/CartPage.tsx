import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MdShoppingCart, MdArrowForward, MdLocalOffer } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { SectionLoader } from '@/components/ui/Spinner'
import { useCart } from '@/hooks/useCart'
import { CartItemRow } from '@/components/customer/Cart/CartItemRow'
import { formatCurrency } from '@/lib/formatters'

/**
 * Full-page shopping cart view (as opposed to the slide-out CartDrawer).
 * Lists every cart item with quantity controls, lets the customer apply
 * a coupon code, shows the order summary breakdown, and proceeds to
 * /customer/checkout.
 */
export default function CartPage() {
  const navigate = useNavigate()
  const { cart, isLoading, applyCoupon, isApplyingCoupon, removeCoupon } = useCart()
  const [couponCode, setCouponCode] = useState('')

  if (isLoading) return <SectionLoader message="Loading your cart…" />

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          icon={<MdShoppingCart size={40} className="text-secondary-300" />}
          title="Your cart is empty"
          description="Looks like you haven't added anything yet. Start exploring our collections!"
          action={{ label: 'Browse Products', onClick: () => navigate('/products') }}
        />
      </div>
    )
  }

  const handleApplyCoupon = () => {
    if (couponCode.trim()) applyCoupon(couponCode.trim())
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-xl font-bold text-secondary-900 mb-6">
        Shopping Cart <span className="text-secondary-400 font-normal">({cart.totalItems} items)</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items list */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
          <div className="divide-y divide-secondary-100">
            {cart.items.map((item) => (
              <CartItemRow key={item.id} item={item} />
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
            <h3 className="text-sm font-semibold text-secondary-900 flex items-center gap-2 mb-3">
              <MdLocalOffer size={16} className="text-primary-600" /> Apply Coupon
            </h3>
            {cart.couponCode ? (
              <div className="flex items-center justify-between bg-success-50 border border-success-200 rounded-xl px-3 py-2.5">
                <span className="text-sm font-medium text-success-700">{cart.couponCode} applied</span>
                <button onClick={() => removeCoupon()} className="text-xs text-success-600 hover:text-success-800 font-medium">
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="flex-1"
                />
                <Button size="sm" variant="outline" loading={isApplyingCoupon} onClick={handleApplyCoupon}>
                  Apply
                </Button>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
            <h3 className="text-sm font-semibold text-secondary-900 mb-4">Order Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-secondary-600">
                <span>Subtotal ({cart.totalItems} items)</span>
                <span>{formatCurrency(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-secondary-600">
                <span>Delivery Charges</span>
                <span>
                  {cart.totalDeliveryCharge === 0 ? (
                    <span className="text-success-600">FREE</span>
                  ) : (
                    formatCurrency(cart.totalDeliveryCharge)
                  )}
                </span>
              </div>
              {cart.totalDiscount > 0 && (
                <div className="flex justify-between text-sm text-success-600">
                  <span>Discount</span>
                  <span>- {formatCurrency(cart.totalDiscount)}</span>
                </div>
              )}
              {cart.couponDiscount && cart.couponDiscount > 0 && (
                <div className="flex justify-between text-sm text-success-600">
                  <span>Coupon Discount</span>
                  <span>- {formatCurrency(cart.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-secondary-900 pt-3 border-t border-secondary-200">
                <span>Total</span>
                <span>{formatCurrency(cart.totalAmount)}</span>
              </div>
            </div>

            <Button
              fullWidth
              size="lg"
              className="mt-5"
              icon={<MdArrowForward size={18} />}
              iconPosition="right"
              onClick={() => navigate('/customer/checkout')}
            >
              Proceed to Checkout
            </Button>

            <Link to="/products" className="block text-center text-sm text-secondary-500 hover:text-secondary-700 mt-3">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}