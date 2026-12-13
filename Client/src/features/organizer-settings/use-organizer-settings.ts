import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { organizerSettingsApi, type OrganizerNotificationPreferences } from '@/features/organizer-settings/api'

const notificationPreferencesKey = ['organizer', 'notification-preferences'] as const

export function useOrganizerNotificationPreferences() {
  return useQuery({
    queryKey: notificationPreferencesKey,
    queryFn: () => organizerSettingsApi.getNotificationPreferences(),
    select: response => response.data,
  })
}

export function useUpdateOrganizerNotificationPreferences() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: Partial<OrganizerNotificationPreferences>) => organizerSettingsApi.updateNotificationPreferences(body),
    onSuccess: ({ data }) => queryClient.setQueryData(notificationPreferencesKey, { data, message: '' }),
  })
}
