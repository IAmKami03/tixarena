import { api } from '@/lib/api'

export interface AppNotification {
  _id: string
  type: string
  title: string
  message: string
  link?: string
  read: boolean
  createdAt: string
}

export interface NotificationsPage {
  notifications: AppNotification[]
  unreadCount: number
  meta: { currentPage: number; limit: number; total: number; totalPages: number; hasMore: boolean }
}

export const notificationsApi = {
  list: (page = 1) => api.get<NotificationsPage>(`/notifications?page=${page}`),
  markRead: (id: string) => api.patch<AppNotification>(`/notifications/${id}/read`, {}),
  markAllRead: () => api.patch<undefined>('/notifications/read-all', {}),
}
