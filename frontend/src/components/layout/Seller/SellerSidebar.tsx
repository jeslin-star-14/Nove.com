import React from 'react'
import { NavLink } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  MdDashboard, MdInventory, MdShoppingCart, MdPerson,
  MdBarChart, MdCardMembership, MdLogout, MdChevronLeft, MdChevronRight,
} from 'react-icons/md'
import { useUIStore } from '@/store/uiStore'
import { useAuth } from '@/hooks/useAuth'
import { getInitials } from '@/lib/formatters'
import { useMySubscription } from '@/hooks/useSellerDashboard'
import { Badge } from '@/components/ui/Badge'

const NAV_ITEMS = [
  { to: '/seller',              icon: MdDashboard,      label: 'Dashboard',    end: true },
  { to: '/seller/products',     icon: MdInventory,      label: 'Products'      },
  { to: '/seller/orders',       icon: MdShoppingCart,   label: 'Orders'        },
  { to: '/seller/analytics',    icon: MdBarChart,       label: 'Analytics'     },
  { to: '/seller/profile',      icon: MdPerson,         label: 'Profile'       },
  { to: '/seller/subscription', icon: MdCardMembership, label: 'Subscription'  },
]

export function SellerSidebar() {
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { user, logout } = useAuth()
  const { data: subscription } = useMySubscription()

  const isExpiringSoon = subscription && subscription.daysRemaining <= 7 && !subscription.isExpired

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={toggleSidebar} />
      )}
      <aside className={clsx(
        'fixed left-0 top-0 h-full z-30 flex flex-col bg-secondary-900 text-white transition-all duration-300',
        sidebarOpen ? 'w-64' : 'w-0 lg:w-20 overflow-hidden',
      )}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-secondary-700 shrink-0">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="font-display font-bold text-white">Seller Hub</span>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700 transition-colors"
          >
            {sidebarOpen ? <MdChevronLeft size={20} /> : <MdChevronRight size={20} />}
          </button>
        </div>

        {/* Subscription warning */}
        {sidebarOpen && isExpiringSoon && (
          <div className="mx-3 mt-3 p-2.5 bg-accent-500/20 border border-accent-500/40 rounded-lg">
            <p className="text-xs text-accent-200 font-medium">
              ⚠ Subscription expires in {subscription.daysRemaining} days
            </p>
          </div>
        )}

        <nav className="flex-1 py-4 px-2 overflow-y-auto space-y-0.5">
          {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-accent-600 text-white'
                  : 'text-secondary-300 hover:bg-secondary-700 hover:text-white',
              )}
            >
              <Icon size={20} className="shrink-0" />
              {sidebarOpen && (
                <span className="flex items-center gap-2">
                  {label}
                  {label === 'Subscription' && isExpiringSoon && (
                    <span className="w-2 h-2 rounded-full bg-accent-400" />
                  )}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-secondary-700 p-3">
          {sidebarOpen ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-accent-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                {getInitials(user?.fullName ?? 'Seller')}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user?.fullName}</p>
                <p className="text-xs text-secondary-400 truncate">{user?.email}</p>
              </div>
              <button
                onClick={() => logout()}
                className="p-1.5 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700 transition-colors"
              >
                <MdLogout size={18} />
              </button>
            </div>
          ) : (
            <button onClick={() => logout()} className="w-full flex items-center justify-center p-2 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700">
              <MdLogout size={20} />
            </button>
          )}
        </div>
      </aside>
    </>
  )
}