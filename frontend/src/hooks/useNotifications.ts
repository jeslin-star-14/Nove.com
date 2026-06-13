import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationService } from '@/services/notificationService'
import { useNotificationStore } from '@/store/notificationStore'
import { useAuthStore } from '@/store/authStore'

const NOTIF_KEYS = {
  all: ['notifications'] as const,
  unread: ['notifications', 'unread-count'] as const,
}

export function useNotifications(page = 0, size = 20) {
  const { setNotifications } = useNotificationStore()
  const { isAuthenticated } = useAuthStore()

  return useQuery({
    queryKey: [...NOTIF_KEYS.all, page, size],
    queryFn: async () => {
      const { data } = await notificationService.getNotifications(page, size)
      if (page === 0) setNotifications(data.data.content)
      return data.data
    },
    enabled: isAuthenticated,
    refetchInterval: 60_000, // Poll every 60s
  })
}

export function useUnreadCount() {
  const { isAuthenticated } = useAuthStore()
  return useQuery({
    queryKey: NOTIF_KEYS.unread,
    queryFn: async () => {
      const { data } = await notificationService.getUnreadCount()
      return data.data.count
    },
    enabled: isAuthenticated,
    refetchInterval: 30_000,
  })
}

export function useMarkNotificationRead() {
  const qc = useQueryClient()
  const { markAsRead } = useNotificationStore()
  return useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: (_, id) => {
      markAsRead(id)
      qc.invalidateQueries({ queryKey: NOTIF_KEYS.unread })
    },
  })
}

export function useMarkAllRead() {
  const qc = useQueryClient()
  const { markAllAsRead } = useNotificationStore()
  return useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      markAllAsRead()
      qc.invalidateQueries({ queryKey: NOTIF_KEYS.unread })
    },
  })
}