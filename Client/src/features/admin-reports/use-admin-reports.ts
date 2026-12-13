import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminReportsApi } from '@/features/admin-reports/api'

export function useAdminFlags() {
  return useQuery({ queryKey: ['admin', 'reports', 'flags'], queryFn: () => adminReportsApi.listFlags(), select: res => res.data })
}

export function useAdminEventFlag(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'reports', 'flags', 'events', id],
    queryFn: () => adminReportsApi.getEventFlag(id as string),
    select: res => res.data,
    enabled: Boolean(id),
  })
}

export function useAdminOrganizerFlag(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'reports', 'flags', 'organizers', id],
    queryFn: () => adminReportsApi.getOrganizerFlag(id as string),
    select: res => res.data,
    enabled: Boolean(id),
  })
}

export function useAdminAuditLog(page = 1) {
  return useQuery({ queryKey: ['admin', 'reports', 'audit-log', page], queryFn: () => adminReportsApi.listAuditLog(page), select: res => res.data })
}

function useInvalidateFlags() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'reports', 'flags'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'events'] })
  }
}

export function useDismissEventFlag() {
  const invalidate = useInvalidateFlags()
  return useMutation({ mutationFn: (id: string) => adminReportsApi.dismissEventFlag(id), onSuccess: invalidate })
}

export function useDismissOrganizerFlag() {
  const invalidate = useInvalidateFlags()
  return useMutation({ mutationFn: (id: string) => adminReportsApi.dismissOrganizerFlag(id), onSuccess: invalidate })
}
