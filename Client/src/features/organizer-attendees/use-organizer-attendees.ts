import { useMutation, useQuery } from '@tanstack/react-query'
import { organizerAttendeesApi, type AttendeeStatusFilter } from '@/features/organizer-attendees/api'

export function useEventAttendees(
  eventId: string | undefined,
  params: { search?: string; status?: AttendeeStatusFilter; page?: number }
) {
  return useQuery({
    queryKey: ['organizer', 'attendees', eventId, params],
    queryFn: () => organizerAttendeesApi.list(eventId as string, params),
    select: response => response.data,
    enabled: Boolean(eventId),
    placeholderData: previousData => previousData,
  })
}

export function useExportAttendeesCsv() {
  return useMutation({
    mutationFn: async ({ eventId, eventTitle }: { eventId: string; eventTitle?: string }) => {
      const response = await organizerAttendeesApi.exportCsv(eventId)
      const url = URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = url
      link.download = `${eventTitle ?? 'event'}-attendees.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    },
  })
}
