import { api } from '@/lib/api'

export interface AdminRefundRequest {
  _id: string
  amount: number
  reason?: string
  status: 'pending' | 'approved' | 'rejected' | 'processed'
  createdAt: string
  event: { _id: string; title?: string; slug: string }
  requestedBy?: { _id: string; fullname: string; email: string }
}

export interface AdminRefundRequestDetail extends AdminRefundRequest {
  event: { _id: string; title?: string; slug: string; refundPolicy?: { type: 'no-refunds' | 'refund-until-days-before'; daysBefore?: number } }
  ticket?: { attendeeName: string; attendeeEmail: string }
  order?: { paystackReference: string }
}

export const adminRefundsApi = {
  list: (page = 1) => api.get<{ refundRequests: AdminRefundRequest[]; meta: { total: number } }>(`/admin/refund-requests?page=${page}`),
  get: (id: string) => api.get<AdminRefundRequestDetail>(`/admin/refund-requests/${id}`),
  approve: (id: string) => api.patch(`/admin/refund-requests/${id}/approve`, {}),
  reject: (id: string, reason?: string) => api.patch(`/admin/refund-requests/${id}/reject`, { reason }),
}
