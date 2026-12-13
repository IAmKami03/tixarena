import { useQuery } from '@tanstack/react-query'
import { organizerOverviewApi, type RevenuePeriod } from '@/features/organizer-overview/api'

export function useOrganizerOverview(period: RevenuePeriod = '30d') {
  return useQuery({
    queryKey: ['organizer', 'overview', period],
    queryFn: () => organizerOverviewApi.get(period),
    select: response => response.data,
  })
}
