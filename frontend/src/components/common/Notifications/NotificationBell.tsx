import React, { useState } from 'react'
import { MdNotificationsNone } from 'react-icons/md'
import { NotificationList } from './NotificationList'

export function NotificationBell({ count = 0 }: { count: number }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-full text-secondary-600 hover:bg-secondary-100 transition-colors"
        aria-label={`${count} notifications`}
      >
        <MdNotificationsNone size={22} />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-600 text-white text-2xs font-bold rounded-full flex items-center justify-center">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-secondary-200 rounded-2xl shadow-modal z-20 overflow-hidden animate-fade-in">
            <NotificationList onClose={() => setOpen(false)} />
          </div>
        </>
      )}
    </div>
  )
}