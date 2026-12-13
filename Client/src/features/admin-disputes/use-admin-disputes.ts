import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminDisputesApi } from '@/features/admin-disputes/api'

export function useAdminDisputes() {
  return useQuery({ queryKey: ['admin', 'disputes'], queryFn: () => adminDisputesApi.list(), select: res => res.data })
}

export function useAdminDispute(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'disputes', id],
    queryFn: () => adminDisputesApi.get(id as string),
    select: res => res.data,
    enabled: Boolean(id),
  })
}

function useInvalidateDisputes() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'disputes'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
  }
}

export function useChallengeDispute() {
  const invalidate = useInvalidateDisputes()
  return useMutation({
    mutationFn: ({ id, serviceDetails }: { id: string; serviceDetails: string }) => adminDisputesApi.challenge(id, serviceDetails),
    onSuccess: invalidate,
  })
}

export function useAcceptDisputeLoss() {
  const invalidate = useInvalidateDisputes()
  return useMutation({
    mutationFn: (id: string) => adminDisputesApi.acceptLoss(id),
    onSuccess: invalidate,
  })
}
