import React from 'react'
import { Outlet } from 'react-router-dom'
import { SellerSidebar } from './SellerSidebar'
import { useUIStore } from '@/store/uiStore'
import { clsx } from 'clsx'
import { MdMenu, MdNotifications } from 'react-icons/md'
import { NotificationBell } from '@/components/common/Notifications/NotificationBell'
import { useNotificationStore } from '@/store/notificationStore'

export function SellerLayout() {
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { unreadCount } = useNotificationStore()

  return (
    <div className="flex h-screen bg-secondary-50 overflow-hidden">
      <SellerSidebar />
      <div className={clsx(
        'flex-1 flex flex-col min-w-0 transition-all duration-300',
        sidebarOpen ? 'lg:ml-64' : 'lg:ml-20',
      )}>
        <header className="h-16 bg-white border-b border-secondary-200 flex items-center justify-between px-4 lg:px-6 shrink-0 sticky top-0 z-10">
          <button onClick={toggleSidebar} className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100">
            <MdMenu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <NotificationBell count={unreadCount} />
            <span className="text-xs font-medium bg-accent-50 text-accent-700 px-2.5 py-1 rounded-full">
              Seller Portal
            </span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-screen-xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}