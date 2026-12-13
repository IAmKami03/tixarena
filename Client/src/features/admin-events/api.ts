import { api } from '@/lib/api'

export type AdminEventsTab = 'all' | 'pending' | 'live' | 'flagged' | 'past' | 'rejected'

export interface AdminEventListItem {
  _id: string
  title?: string
  slug: string
  type: 'free' | 'paid'
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'cancelled' | 'postponed' | 'removed'
  flagged: boolean
  ticketsSoldCount: number
  capacity?: number
  startDate?: string
  createdAt: string
  organizer: { _id: string; fullname: string; organizerProfile?: { businessName?: string } }
}

export const adminEventsApi = {
  list: (tab: AdminEventsTab, q: string, page = 1) =>
    api.get<{ events: AdminEventListItem[]; meta: { total: number } }>(
      `/admin/events?tab=${tab}&page=${page}${q ? `&q=${encodeURIComponent(q)}` : ''}`
    ),
  flag: (id: string, reason?: string) => api.patch(`/admin/events/${id}/flag`, { reason }),
  unflag: (id: string) => api.patch(`/admin/events/${id}/unflag`, {}),
  remove: (id: string, reason?: string) => api.patch(`/admin/events/${id}/remove`, { reason }),
}
