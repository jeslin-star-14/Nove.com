import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  MdDashboard, MdStorefront, MdPeople, MdShoppingCart, MdCategory,
  MdImage, MdSettings, MdCardMembership, MdAssessment, MdLogout,
  MdChevronLeft, MdChevronRight, MdHistory,
} from 'react-icons/md'
import { useUIStore } from '@/store/uiStore'
import { useAuth } from '@/hooks/useAuth'
import { getInitials } from '@/lib/formatters'
import { APP_NAME } from '@/lib/constants'

const NAV_ITEMS = [
  { to: '/admin',                icon: MdDashboard,      label: 'Dashboard',      end: true },
  { to: '/admin/sellers',        icon: MdStorefront,     label: 'Sellers'         },
  { to: '/admin/customers',      icon: MdPeople,         label: 'Customers'       },
  { to: '/admin/orders',         icon: MdShoppingCart,   label: 'Orders'          },
  { to: '/admin/categories',     icon: MdCategory,       label: 'Categories'      },
  { to: '/admin/banners',        icon: MdImage,          label: 'Banners'         },
  { to: '/admin/subscriptions',  icon: MdCardMembership, label: 'Subscriptions'   },
  { to: '/admin/reports',        icon: MdAssessment,     label: 'Reports'         },
  { to: '/admin/activity-logs',  icon: MdHistory,        label: 'Activity Logs'   },
  { to: '/admin/settings',       icon: MdSettings,       label: 'Settings'        },
]

export function AdminSidebar() {
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside className={clsx(
        'fixed left-0 top-0 h-full z-30 flex flex-col bg-secondary-900 text-white',
        'transition-all duration-300 ease-in-out',
        sidebarOpen ? 'w-64' : 'w-0 lg:w-20 overflow-hidden',
      )}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-secondary-700 shrink-0">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">F</span>
              </div>
              <span className="font-display font-bold text-white text-lg">{APP_NAME}</span>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700 transition-colors"
          >
            {sidebarOpen ? <MdChevronLeft size={20} /> : <MdChevronRight size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 overflow-y-auto space-y-0.5">
          {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group',
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-secondary-300 hover:bg-secondary-700 hover:text-white',
              )}
            >
              <Icon size={20} className="shrink-0" />
              {sidebarOpen && <span>{label}</span>}
              {!sidebarOpen && (
                <span className="absolute left-20 bg-secondary-800 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity">
                  {label}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="border-t border-secondary-700 p-3">
          {sidebarOpen ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                {getInitials(user?.fullName ?? 'Admin')}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user?.fullName}</p>
                <p className="text-xs text-secondary-400 truncate">{user?.email}</p>
              </div>
              <button
                onClick={() => logout()}
                className="p-1.5 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700 transition-colors"
                title="Logout"
              >
                <MdLogout size={18} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => logout()}
              className="w-full flex items-center justify-center p-2 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700 transition-colors"
              title="Logout"
            >
              <MdLogout size={20} />
            </button>
          )}
        </div>
      </aside>
    </>
  )
}