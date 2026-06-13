import React from 'react'
import { Outlet } from 'react-router-dom'
import { AdminSidebar } from './AdminSidebar'
import { AdminNavbar } from './AdminNavbar'
import { useUIStore } from '@/store/uiStore'
import { clsx } from 'clsx'

export function AdminLayout() {
  const { sidebarOpen } = useUIStore()

  return (
    <div className="flex h-screen bg-secondary-50 overflow-hidden">
      <AdminSidebar />
      <div className={clsx(
        'flex-1 flex flex-col min-w-0 transition-all duration-300',
        sidebarOpen ? 'lg:ml-64' : 'lg:ml-20',
      )}>
        <AdminNavbar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-screen-2xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}