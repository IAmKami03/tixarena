import { api } from '@/lib/api'

export interface AdminSettingsAdmin {
  _id: string
  fullname: string
  email: string
  adminRole: 'owner' | 'admin' | 'support'
  isPending: boolean
}

export interface AdminSettings {
  commissionRatePercent: number
  currency: string
  payoutHoldDays: number
  autoApproveEvents: boolean
  autoApprovePromotions: boolean
  maintenanceMode: boolean
  admins: AdminSettingsAdmin[]
}

export type AdminSettingsPatch = Partial<Omit<AdminSettings, 'admins'>>

export type AdminRole = 'admin' | 'support'

export interface InviteAdminInput {
  fullname: string
  email: string
  adminRole: AdminRole
}

export const adminSettingsApi = {
  get: () => api.get<AdminSettings>('/admin/settings'),
  update: (patch: AdminSettingsPatch) => api.patch<AdminSettings>('/admin/settings', patch),
  updateAdminRole: (id: string, adminRole: 'owner' | 'admin' | 'support') =>
    api.patch<AdminSettingsAdmin>(`/admin/settings/admins/${id}/role`, { adminRole }),
  inviteAdmin: (input: InviteAdminInput) => api.post<AdminSettingsAdmin>('/admin/settings/admins/invite', input),
  resendInvite: (id: string) => api.post<undefined>(`/admin/settings/admins/${id}/resend-invite`, {}),
  revokeInvite: (id: string) => api.delete<undefined>(`/admin/settings/admins/${id}/invite`),
}
