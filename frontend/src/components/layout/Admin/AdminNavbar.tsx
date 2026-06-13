import React from 'react'
import { MdMenu, MdNotifications, MdSearch } from 'react-icons/md'
import { useUIStore } from '@/store/uiStore'
import { useNotificationStore } from '@/store/notificationStore'
import { NotificationBell } from '@/components/common/Notifications/NotificationBell'

export function AdminNavbar() {
  const { toggleSidebar } = useUIStore()
  const { unreadCount } = useNotificationStore()

  return (
    <header className="h-16 bg-white border-b border-secondary-200 flex items-center justify-between px-4 lg:px-6 shrink-0 sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 transition-colors"
        >
          <MdMenu size={22} />
        </button>
        <div className="relative hidden sm:block">
          <MdSearch size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
          <input
            type="search"
            placeholder="Search anything…"
            className="pl-9 pr-4 h-9 w-64 text-sm bg-secondary-50 border border-secondary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <NotificationBell count={unreadCount} />
        <div className="hidden sm:block text-xs text-secondary-500 font-medium bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full">
          Super Admin
        </div>
      </div>
    </header>
  )
}