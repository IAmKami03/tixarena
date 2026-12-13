import { useQuery } from '@tanstack/react-query'
import { organizerPayoutsApi } from '@/features/organizer-payouts/api'

export function useOrganizerPayouts() {
  return useQuery({
    queryKey: ['organizer', 'payouts'],
    queryFn: () => organizerPayoutsApi.get(),
    select: response => response.data,
  })
}
