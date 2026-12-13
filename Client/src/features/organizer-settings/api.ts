import { api } from '@/lib/api'

export interface OrganizerNotificationPreferences {
  newSalesRsvps: boolean
  dailySalesSummary: boolean
  payoutConfirmations: boolean
  eventApprovals: boolean
}

export const organizerSettingsApi = {
  getNotificationPreferences: () => api.get<OrganizerNotificationPreferences>('/organizers/notification-preferences'),

  updateNotificationPreferences: (body: Partial<OrganizerNotificationPreferences>) =>
    api.patch<OrganizerNotificationPreferences>('/organizers/notification-preferences', body),
}
