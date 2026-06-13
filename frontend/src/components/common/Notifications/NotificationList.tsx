import React from 'react'
import { MdDoneAll, MdNotificationsNone } from 'react-icons/md'
import { useNotifications, useMarkAllRead } from '@/hooks/useNotifications'
import { useNotificationStore } from '@/store/notificationStore'
import { formatRelativeTime } from '@/lib/formatters'
import { Spinner } from '@/components/ui/Spinner'

export function NotificationList({ onClose }: { onClose?: () => void }) {
  const { isLoading } = useNotifications()
  const { notifications } = useNotificationStore()
  const markAllMutation = useMarkAllRead()

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-100">
        <h3 className="text-sm font-semibold text-secondary-900">Notifications</h3>
        <button
          onClick={() => markAllMutation.mutate()}
          className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium"
        >
          <MdDoneAll size={14} /> Mark all read
        </button>
      </div>

      {/* Body */}
      <div className="max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-secondary-400">
            <MdNotificationsNone size={32} />
            <p className="mt-2 text-sm">No notifications</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`px-4 py-3 border-b border-secondary-50 hover:bg-secondary-50 transition-colors cursor-pointer ${!n.isRead ? 'bg-primary-50/50' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.isRead ? 'bg-primary-500' : 'bg-transparent'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary-900">{n.title}</p>
                  <p className="text-xs text-secondary-500 mt-0.5 line-clamp-2">{n.message}</p>
                  <p className="text-2xs text-secondary-400 mt-1">{formatRelativeTime(n.createdAt)}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-secondary-100">
        <button className="w-full text-xs text-center text-primary-600 hover:text-primary-700 font-medium" onClick={onClose}>
          View all notifications
        </button>
      </div>
    </div>
  )
}