import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminRefundsApi } from '@/features/admin-refunds/api'

export function useAdminRefundRequests(page = 1) {
  return useQuery({
    queryKey: ['admin', 'refund-requests', page],
    queryFn: () => adminRefundsApi.list(page),
    select: res => res.data,
  })
}

export function useAdminRefundRequest(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'refund-requests', id],
    queryFn: () => adminRefundsApi.get(id as string),
    select: res => res.data,
    enabled: Boolean(id),
  })
}

function useInvalidateRefunds() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'refund-requests'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
  }
}

export function useApproveRefundRequest() {
  const invalidate = useInvalidateRefunds()
  return useMutation({
    mutationFn: (id: string) => adminRefundsApi.approve(id),
    onSuccess: invalidate,
  })
}

export function useRejectRefundRequest() {
  const invalidate = useInvalidateRefunds()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => adminRefundsApi.reject(id, reason),
    onSuccess: invalidate,
  })
}
