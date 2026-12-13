import { api } from '@/lib/api'

export type AdminDisputeStatus = 'awaiting-merchant-feedback' | 'awaiting-bank-feedback' | 'pending' | 'challenged' | 'accepted-loss' | 'resolved'

export interface AdminDisputeListItem {
  _id: string
  event: { _id: string; title?: string; slug: string }
  amount: number
  status: AdminDisputeStatus
  attendeeName: string
  raisedAt: string
}

export interface AdminDisputeDetail {
  _id: string
  event: { _id: string; title?: string; slug: string }
  amount: number
  status: AdminDisputeStatus
  raisedAt: string
  resolvedAt?: string
  attendeeName: string
  attendeeEmail?: string
  paystackReference?: string
}

export const adminDisputesApi = {
  list: () => api.get<AdminDisputeListItem[]>('/admin/disputes'),
  get: (id: string) => api.get<AdminDisputeDetail>(`/admin/disputes/${id}`),
  challenge: (id: string, serviceDetails: string) => api.post(`/admin/disputes/${id}/challenge`, { serviceDetails }),
  acceptLoss: (id: string) => api.post(`/admin/disputes/${id}/accept-loss`, {}),
}
