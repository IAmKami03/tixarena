import { useQuery } from '@tanstack/react-query'
import { adminOverviewApi, type AdminRevenuePeriod } from '@/features/admin-overview/api'

export function useAdminOverview(period: AdminRevenuePeriod = '30d') {
  return useQuery({
    queryKey: ['admin', 'overview', period],
    queryFn: () => adminOverviewApi.get(period),
    select: response => response.data,
  })
}
