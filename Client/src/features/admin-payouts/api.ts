import { api } from '@/lib/api'

export interface AdminPayoutsOverview {
  heldInEscrow: number
  heldInEscrowEventsCount: number
  readyToRelease: number
  paidOutAllTime: number
  commissionCollected: number
}

export interface AdminAwaitingPayout {
  organizerId: string
  organizerName: string
  eventId: string
  eventTitle?: string
  amount: number
  releaseDate: string | null
  status: 'held' | 'ready' | 'processing'
  hasPayoutRecipient: boolean
}

export interface AdminPayoutHistoryItem {
  organizerName: string
  eventTitle?: string
  amount: number
  paidAt: string
}

export const adminPayoutsApi = {
  overview: () => api.get<AdminPayoutsOverview>('/admin/payouts/overview'),
  awaiting: () => api.get<AdminAwaitingPayout[]>('/admin/payouts/awaiting'),
  history: (page = 1) => api.get<{ payouts: AdminPayoutHistoryItem[]; meta: { total: number } }>(`/admin/payouts/history?page=${page}`),
  release: (organizerId: string, eventId: string) => api.post<{ released: number; failed: number }>(`/admin/payouts/${organizerId}/${eventId}/release`, {}),
}
