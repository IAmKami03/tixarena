import { api } from '@/lib/api'

export interface AdminFlag {
  targetType: 'event' | 'organizer'
  targetId: string
  subject: string
  reason: string
  reportCount: number
}

export interface AdminFlagReport {
  _id: string
  reason: string
  reporterName: string
  createdAt: string
}

export interface AdminEventFlagDetail {
  event: {
    _id: string
    title?: string
    organizerName: string
    categoryName?: string
    startDate?: string
    venue?: { name: string; address: string; city: string }
    isOnline: boolean
  }
  reports: AdminFlagReport[]
}

export interface AdminOrganizerFlagDetail {
  organizer: {
    _id: string
    fullname: string
    email: string
    createdAt: string
    ordersCount: number
    organizerProfile?: { businessName?: string }
  }
  reports: AdminFlagReport[]
}

export interface AdminAuditLogEntry {
  _id: string
  action: string
  targetLabel: string
  adminName: string
  createdAt: string
}

export const adminReportsApi = {
  listFlags: () => api.get<AdminFlag[]>('/admin/reports/flags'),
  getEventFlag: (id: string) => api.get<AdminEventFlagDetail>(`/admin/reports/flags/events/${id}`),
  getOrganizerFlag: (id: string) => api.get<AdminOrganizerFlagDetail>(`/admin/reports/flags/organizers/${id}`),
  dismissEventFlag: (id: string) => api.patch(`/admin/reports/flags/events/${id}/dismiss`, {}),
  dismissOrganizerFlag: (id: string) => api.patch(`/admin/reports/flags/organizers/${id}/dismiss`, {}),
  listAuditLog: (page = 1) => api.get<{ entries: AdminAuditLogEntry[]; meta: { total: number } }>(`/admin/reports/audit-log?page=${page}`),
}
