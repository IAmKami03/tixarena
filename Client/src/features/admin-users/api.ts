import { api } from '@/lib/api'

export type AdminUsersTab = 'all' | 'active' | 'suspended'

export interface AdminUserListItem {
  _id: string
  fullname: string
  email: string
  isSuspended?: boolean
  createdAt: string
  ordersCount: number
  totalSpent: number
}

export interface AdminUserOrderHistoryItem {
  event: { _id: string; title?: string; slug: string }
  amount: number
  status: string
  createdAt: string
}

export interface AdminUserDetail extends AdminUserListItem {
  orderHistory: AdminUserOrderHistoryItem[]
}

export const adminUsersApi = {
  list: (tab: AdminUsersTab, q: string, page = 1) =>
    api.get<{ users: AdminUserListItem[]; meta: { total: number } }>(`/admin/attendees?tab=${tab}&page=${page}${q ? `&q=${encodeURIComponent(q)}` : ''}`),
  get: (id: string) => api.get<AdminUserDetail>(`/admin/attendees/${id}`),
  suspend: (id: string) => api.patch(`/admin/users/${id}/suspend`, {}),
  unsuspend: (id: string) => api.patch(`/admin/users/${id}/unsuspend`, {}),
}
