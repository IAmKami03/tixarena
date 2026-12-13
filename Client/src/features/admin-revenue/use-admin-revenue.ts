import { useQuery } from '@tanstack/react-query'
import { adminRevenueApi } from '@/features/admin-revenue/api'

export function useAdminRevenue() {
  return useQuery({
    queryKey: ['admin', 'revenue'],
    queryFn: () => adminRevenueApi.get(),
    select: res => res.data,
  })
}
