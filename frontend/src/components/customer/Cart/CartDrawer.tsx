import React from 'react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { MdClose, MdShoppingCartCheckout } from 'react-icons/md'
import { useCart } from '@/hooks/useCart'
import { Spinner } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatCurrency } from '@/lib/formatters'
import { CartItemRow } from './CartItemRow'
import { MdShoppingCart } from 'react-icons/md'

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cart, isLoading } = useCart()

  return (
    <>
      {/* Backdrop */}
      <div
        className={clsx(
          'fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        className={clsx(
          'fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 flex flex-col shadow-modal',
          'transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-secondary-200 shrink-0">
          <div className="flex items-center gap-2">
            <MdShoppingCart size={22} className="text-primary-600" />
            <h2 className="text-lg font-semibold text-secondary-900">
              Shopping Cart
              {cart && cart.totalItems > 0 && (
                <span className="ml-2 text-sm font-normal text-secondary-500">({cart.totalItems} items)</span>
              )}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-secondary-400 hover:bg-secondary-100 hover:text-secondary-600 transition-colors"
          >
            <MdClose size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-16"><Spinner size="lg" /></div>
          ) : !cart || cart.items.length === 0 ? (
            <EmptyState
              icon={<MdShoppingCart size={32} className="text-secondary-300" />}
              title="Your cart is empty"
              description="Browse our collection and add items you love."
              action={{ label: 'Start Shopping', onClick: onClose }}
              className="py-24"
            />
          ) : (
            <div className="divide-y divide-secondary-100">
              {cart.items.map((item) => (
                <CartItemRow key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart && cart.items.length > 0 && (
          <div className="border-t border-secondary-200 p-5 space-y-4 shrink-0 bg-secondary-50">
            {/* Coupon */}
            {cart.couponCode && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-success-600 font-medium">🏷 {cart.couponCode}</span>
                <span className="text-success-600">- {formatCurrency(cart.couponDiscount ?? 0)}</span>
              </div>
            )}

            {/* Summary */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm text-secondary-600">
                <span>Subtotal</span><span>{formatCurrency(cart.subtotal)}</span>
              </div>
              {cart.totalDeliveryCharge > 0 && (
                <div className="flex justify-between text-sm text-secondary-600">
                  <span>Delivery</span><span>{formatCurrency(cart.totalDeliveryCharge)}</span>
                </div>
              )}
              {cart.totalDiscount > 0 && (
                <div className="flex justify-between text-sm text-success-600">
                  <span>Discount</span><span>- {formatCurrency(cart.totalDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-secondary-900 pt-2 border-t border-secondary-200">
                <span>Total</span><span>{formatCurrency(cart.totalAmount)}</span>
              </div>
            </div>

            <Link to="/customer/checkout" onClick={onClose}>
              <Button fullWidth size="lg" icon={<MdShoppingCartCheckout size={20} />}>
                Proceed to Checkout
              </Button>
            </Link>
            <button
              onClick={onClose}
              className="w-full text-sm text-secondary-500 hover:text-secondary-700 text-center py-1"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </>
  )
}