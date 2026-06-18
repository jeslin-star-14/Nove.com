import React from 'react'
import { Link } from 'react-router-dom'
import {
  MdShoppingBag, MdFavoriteBorder, MdLocationOn, MdRateReview,
  MdArrowForward, MdLocalShipping,
} from 'react-icons/md'
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge'
import { SectionLoader } from '@/components/ui/Spinner'
import { useMyOrders } from '@/hooks/useOrders'
import { useAuthStore } from '@/store/authStore'
import { formatCurrency, formatDate, getInitials } from '@/lib/formatters'

export function CustomerDashboard() {
  const { user } = useAuthStore()
  const { data: ordersData, isLoading } = useMyOrders({ size: 5 })

  const activeOrders = (ordersData?.content ?? []).filter(
    (o) => !['DELIVERED', 'CANCELLED', 'REJECTED', 'REFUNDED'].includes(o.orderStatus),
  )

  const quickLinks = [
    { to: '/customer/orders',    icon: MdShoppingBag,    label: 'My Orders',    color: 'bg-blue-50 text-blue-600' },
    { to: '/customer/wishlist',  icon: MdFavoriteBorder, label: 'Wishlist',     color: 'bg-pink-50 text-pink-600' },
    { to: '/customer/addresses', icon: MdLocationOn,     label: 'Addresses',    color: 'bg-violet-50 text-violet-600' },
    { to: '/customer/reviews',   icon: MdRateReview,     label: 'My Reviews',   color: 'bg-amber-50 text-amber-600' },
  ]

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
        <div className="flex items-center gap-4 relative">
          <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold border-2 border-white/30">
            {getInitials(user?.fullName ?? '')}
          </div>
          <div>
            <h1 className="text-lg font-bold">Hi, {user?.fullName?.split(' ')[0]} 👋</h1>
            <p className="text-sm text-white/80 mt-0.5">Welcome to your account dashboard</p>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickLinks.map(({ to, icon: Icon, label, color }) => (
          <Link key={to} to={to} className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4 flex flex-col items-center gap-2 hover:shadow-card-hover hover:-translate-y-0.5 transition-all">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
              <Icon size={22} />
            </div>
            <span className="text-xs font-medium text-secondary-700 text-center">{label}</span>
          </Link>
        ))}
      </div>

      {/* Active orders */}
      {activeOrders.length > 0 && (
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-secondary-100">
            <h3 className="text-sm font-semibold text-secondary-900 flex items-center gap-2">
              <MdLocalShipping size={18} className="text-primary-600" /> Active Orders
            </h3>
            <Link to="/customer/orders" className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
              View all <MdArrowForward size={12} />
            </Link>
          </div>
          <div className="divide-y divide-secondary-100">
            {activeOrders.slice(0, 3).map((order) => (
              <Link key={order.id} to={`/customer/orders/${order.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-secondary-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-secondary-900">#{order.orderCode}</p>
                  <p className="text-xs text-secondary-500 mt-0.5">{order.items.length} item{order.items.length > 1 ? 's' : ''} · {formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <span className="text-sm font-semibold text-secondary-900">{formatCurrency(order.totalAmount)}</span>
                  <OrderStatusBadge status={order.orderStatus} size="sm" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent orders */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-secondary-100">
          <h3 className="text-sm font-semibold text-secondary-900">Recent Orders</h3>
          <Link to="/customer/orders" className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
            View all <MdArrowForward size={12} />
          </Link>
        </div>
        {isLoading ? (
          <div className="py-10"><SectionLoader /></div>
        ) : ordersData?.content?.length ? (
          <div className="divide-y divide-secondary-100">
            {ordersData.content.map((order) => (
              <Link key={order.id} to={`/customer/orders/${order.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-secondary-50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-secondary-100 shrink-0 overflow-hidden">
                  {order.items[0]?.productImageUrl ? <img src={order.items[0].productImageUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl">🛍️</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary-900 truncate">{order.items[0]?.productTitle}{order.items.length > 1 && ` +${order.items.length - 1} more`}</p>
                  <p className="text-xs text-secondary-500 mt-0.5">#{order.orderCode} · {formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-secondary-900">{formatCurrency(order.totalAmount)}</p>
                  <OrderStatusBadge status={order.orderStatus} size="sm" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <MdShoppingBag size={32} className="mx-auto text-secondary-300 mb-2" />
            <p className="text-sm text-secondary-500">No orders yet. Start shopping!</p>
            <Link to="/products" className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block">Browse Products →</Link>
          </div>
        )}
      </div>
    </div>
  )
}