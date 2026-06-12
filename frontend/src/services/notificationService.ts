import apiClient from '@/lib/axios'
import type { ApiResponse, PagedResponse } from '@/types/api.types'
import type { Notification } from '@/types/notification.types'

export const notificationService = {
  getNotifications: (page = 0, size = 20) =>
    apiClient.get<ApiResponse<PagedResponse<Notification>>>('/notifications', {
      params: { page, size },
    }),

  getUnreadCount: () =>
    apiClient.get<ApiResponse<{ count: number }>>('/notifications/unread-count'),

  markAsRead: (id: string) =>
    apiClient.patch<ApiResponse>(`/notifications/${id}/read`),

  markAllAsRead: () =>
    apiClient.patch<ApiResponse>('/notifications/read-all'),

  deleteNotification: (id: string) =>
    apiClient.delete<ApiResponse>(`/notifications/${id}`),
}