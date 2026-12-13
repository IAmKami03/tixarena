import { api } from '@/lib/api'

export type AdminOrganizersTab = 'all' | 'verified' | 'pending' | 'suspended'

export interface AdminOrganizerListItem {
  _id: string
  fullname: string
  email: string
  isSuspended?: boolean
  eventsCount: number
  revenue: number
  organizerProfile: { businessName?: string; category?: string; city?: string; approvalStatus: 'draft' | 'pending' | 'approved' | 'rejected' }
}

export const adminOrganizersApi = {
  list: (tab: AdminOrganizersTab, q: string, page = 1) =>
    api.get<{ organizers: AdminOrganizerListItem[]; meta: { total: number } }>(
      `/admin/organizers?tab=${tab}&page=${page}${q ? `&q=${encodeURIComponent(q)}` : ''}`
    ),
  // Suspend/unsuspend are role-agnostic on the server (/admin/users/:id/...)
  // — reused here rather than duplicated per-role endpoints.
  suspend: (id: string) => api.patch(`/admin/users/${id}/suspend`, {}),
  unsuspend: (id: string) => api.patch(`/admin/users/${id}/unsuspend`, {}),
  createPayoutRecipient: (id: string) => api.post(`/admin/organizers/${id}/payout-recipient`, {}),
}
