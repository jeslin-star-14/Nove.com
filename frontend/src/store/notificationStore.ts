import { create } from 'zustand'
import type { Notification } from '@/types/notification.types'

interface NotificationState {
  notifications: Notification[]
  unreadCount: number

  setNotifications: (notifications: Notification[]) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  addNotification: (notification: Notification) => void
  removeNotification: (id: string) => void
}

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  notifications: [],
  unreadCount: 0,

  setNotifications: (notifications) =>
    set({ notifications, unreadCount: notifications.filter((n) => !n.isRead).length }),

  markAsRead: (id) => {
    const updated = get().notifications.map((n) =>
      n.id === id ? { ...n, isRead: true } : n,
    )
    set({ notifications: updated, unreadCount: updated.filter((n) => !n.isRead).length })
  },

  markAllAsRead: () => {
    const updated = get().notifications.map((n) => ({ ...n, isRead: true }))
    set({ notifications: updated, unreadCount: 0 })
  },

  addNotification: (notification) => {
    const notifications = [notification, ...get().notifications]
    set({ notifications, unreadCount: notifications.filter((n) => !n.isRead).length })
  },

  removeNotification: (id) => {
    const notifications = get().notifications.filter((n) => n.id !== id)
    set({ notifications, unreadCount: notifications.filter((n) => !n.isRead).length })
  },
}))