import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminPayoutsApi } from '@/features/admin-payouts/api'

export function useAdminPayoutsOverview() {
  return useQuery({ queryKey: ['admin', 'payouts', 'overview'], queryFn: () => adminPayoutsApi.overview(), select: res => res.data })
}

export function useAdminAwaitingPayouts() {
  return useQuery({ queryKey: ['admin', 'payouts', 'awaiting'], queryFn: () => adminPayoutsApi.awaiting(), select: res => res.data })
}

export function useAdminPayoutHistory(page = 1) {
  return useQuery({ queryKey: ['admin', 'payouts', 'history', page], queryFn: () => adminPayoutsApi.history(page), select: res => res.data })
}

export function useReleasePayout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ organizerId, eventId }: { organizerId: string; eventId: string }) => adminPayoutsApi.release(organizerId, eventId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'payouts'] }),
  })
}
