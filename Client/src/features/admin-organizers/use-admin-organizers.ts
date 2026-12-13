import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminOrganizersApi, type AdminOrganizersTab } from '@/features/admin-organizers/api'

export function useAdminOrganizers(tab: AdminOrganizersTab, q: string, page = 1) {
  return useQuery({
    queryKey: ['admin', 'organizers', 'list', tab, q, page],
    queryFn: () => adminOrganizersApi.list(tab, q, page),
    select: res => res.data,
  })
}

function useInvalidateOrganizers() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ['admin', 'organizers'] })
}

export function useSuspendOrganizer() {
  const invalidate = useInvalidateOrganizers()
  return useMutation({ mutationFn: (id: string) => adminOrganizersApi.suspend(id), onSuccess: invalidate })
}

export function useUnsuspendOrganizer() {
  const invalidate = useInvalidateOrganizers()
  return useMutation({ mutationFn: (id: string) => adminOrganizersApi.unsuspend(id), onSuccess: invalidate })
}

export function useCreatePayoutRecipient() {
  const invalidate = useInvalidateOrganizers()
  return useMutation({
    mutationFn: (id: string) => adminOrganizersApi.createPayoutRecipient(id),
    onSuccess: invalidate,
  })
}
