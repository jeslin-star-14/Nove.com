import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  MdDashboard,
  MdShoppingBag,
  MdFavoriteBorder,
  MdLocationOn,
  MdPerson,
  MdRateReview,
  MdMenu,
  MdClose,
  MdArrowBack,
} from 'react-icons/md'
import { useAuthStore } from '@/store/authStore'
import { getInitials } from '@/lib/formatters'
import { CartDrawer } from '@/components/customer/Cart/CartDrawer'
import { useCartStore } from '@/store/cartStore'

const NAV_ITEMS = [
  { to: '/customer',           icon: MdDashboard,     label: 'Dashboard',  end: true },
  { to: '/customer/orders',    icon: MdShoppingBag,   label: 'My Orders'             },
  { to: '/customer/wishlist',  icon: MdFavoriteBorder,label: 'Wishlist'               },
  { to: '/customer/addresses', icon: MdLocationOn,    label: 'Addresses'              },
  { to: '/customer/reviews',   icon: MdRateReview,    label: 'My Reviews'             },
  { to: '/customer/profile',   icon: MdPerson,        label: 'Profile'                },
]

export function CustomerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuthStore()
  const navigate  = useNavigate()
  const { isCartOpen, closeCart } = useCartStore()

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-secondary-200 shadow-sm h-14 flex items-center px-4 gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-lg text-secondary-500 hover:bg-secondary-100 transition-colors"
          aria-label="Go back"
        >
          <MdArrowBack size={20} />
        </button>
        <h1 className="text-base font-semibold text-secondary-900 flex-1">My Account</h1>
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden p-1.5 rounded-lg text-secondary-500 hover:bg-secondary-100"
          aria-label="Open menu"
        >
          <MdMenu size={20} />
        </button>
      </header>

      <div className="max-w-screen-lg mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* ── Sidebar ── */}
          <>
            {/* Mobile overlay */}
            {sidebarOpen && (
              <div
                className="fixed inset-0 bg-black/40 z-40 md:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}

            <aside
              className={clsx(
                'fixed md:static inset-y-0 left-0 z-50 md:z-auto w-64 md:w-56 bg-white md:bg-transparent',
                'flex flex-col md:flex-shrink-0 transition-transform duration-300',
                sidebarOpen ? 'translate-x-0 shadow-modal' : '-translate-x-full md:translate-x-0',
              )}
            >
              {/* Mobile header */}
              <div className="flex items-center justify-between p-4 border-b border-secondary-100 md:hidden">
                <span className="font-semibold text-secondary-900">My Account</span>
                <button onClick={() => setSidebarOpen(false)}>
                  <MdClose size={20} className="text-secondary-500" />
                </button>
              </div>

              {/* User card */}
              <div className="hidden md:flex items-center gap-3 bg-white rounded-2xl p-4 border border-secondary-200 mb-3 shadow-card">
                <div className="w-11 h-11 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-base shrink-0">
                  {user?.profilePictureUrl ? (
                    <img
                      src={user.profilePictureUrl}
                      alt={user.fullName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    getInitials(user?.fullName ?? '')
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-secondary-900 truncate">{user?.fullName}</p>
                  <p className="text-xs text-secondary-500 truncate">{user?.email}</p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 p-3 md:p-0 space-y-0.5 md:bg-white md:rounded-2xl md:border md:border-secondary-200 md:shadow-card md:overflow-hidden">
                {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors',
                        'md:rounded-none first:md:rounded-t-2xl last:md:rounded-b-2xl',
                        isActive
                          ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600 md:border-r-[3px]'
                          : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900',
                      )
                    }
                  >
                    <Icon size={18} className="shrink-0" />
                    {label}
                  </NavLink>
                ))}
              </nav>
            </aside>
          </>

          {/* ── Main content ── */}
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>

      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
    </div>
  )
}