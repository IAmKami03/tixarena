import { api } from '@/lib/api'

export interface AdminPendingEvent {
  _id: string
  title?: string
  slug: string
  type: 'free' | 'paid'
  status: string
  flagged: boolean
  createdAt: string
  organizer: { _id: string; fullname: string; email: string; organizerProfile?: { businessName?: string; approvalStatus?: string } }
  category?: { _id: string; name: string }
}

export interface AdminEventTicketType {
  _id: string
  name: string
  price: number
  quantity: number
  quantitySold: number
}

export interface AdminEventDetail extends AdminPendingEvent {
  description?: string
  coverImage?: string
  venue?: { name: string; address: string; city: string; state?: string }
  isOnline: boolean
  startDate?: string
  endDate?: string
  capacity?: number
  agePolicy?: string
  refundPolicy?: { type: 'no-refunds' | 'refund-until-days-before'; daysBefore?: number }
  rejectionReason?: string
  ticketTypes: AdminEventTicketType[]
}

export interface AdminPendingOrganizer {
  _id: string
  fullname: string
  email: string
  createdAt: string
  organizerProfile: {
    businessName?: string
    category?: string
    city?: string
    publicEmail?: string
    bankName?: string
    bankCode?: string
    accountNumber?: string
    accountName?: string
    paystackRecipientCode?: string
    approvalStatus: 'draft' | 'pending' | 'approved' | 'rejected'
    submittedAt?: string
    cacCertificateUrl?: string
    directorIdUrl?: string
    proofOfAddressUrl?: string
  }
}

export interface AdminOrganizerDetail extends AdminPendingOrganizer {
  eventsRunCount: number
  ticketsSold: number
  revenue: number
  paidOut: number
  isSuspended?: boolean
  recentEvents: { _id: string; title?: string; slug: string; status: string; sold: number; capacity?: number }[]
}

export const adminApprovalsApi = {
  listPendingEvents: (page = 1) => api.get<{ events: AdminPendingEvent[]; meta: { total: number } }>(`/admin/events/pending?page=${page}`),
  getEvent: (id: string) => api.get<AdminEventDetail>(`/admin/events/${id}`),
  approveEvent: (id: string) => api.patch(`/admin/events/${id}/approve`, {}),
  rejectEvent: (id: string, reason: string) => api.patch(`/admin/events/${id}/reject`, { reason }),

  listPendingOrganizers: (page = 1) =>
    api.get<{ organizers: AdminPendingOrganizer[]; meta: { total: number } }>(`/admin/organizers/pending?page=${page}`),
  getOrganizer: (id: string) => api.get<AdminOrganizerDetail>(`/admin/organizers/${id}`),
  approveOrganizer: (id: string) => api.patch(`/admin/organizers/${id}/approve`, {}),
  rejectOrganizer: (id: string) => api.patch(`/admin/organizers/${id}/reject`, {}),
}
