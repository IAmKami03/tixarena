import { useMutation, useQueryClient } from '@tanstack/react-query'
import { organizerCheckinApi } from '@/features/organizer-checkin/api'

export function useCheckInTicket(eventId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (code: string) => organizerCheckinApi.checkIn(eventId as string, code),
    onSuccess: () => {
      // Refresh the manual-lookup list and the Attendees page's stats/table
      // so a scan here is reflected everywhere immediately.
      queryClient.invalidateQueries({ queryKey: ['organizer', 'attendees', eventId] })
    },
  })
}
