import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminEventsApi, type AdminEventsTab } from '@/features/admin-events/api'

export function useAdminEvents(tab: AdminEventsTab, q: string, page = 1) {
  return useQuery({
    queryKey: ['admin', 'events', 'list', tab, q, page],
    queryFn: () => adminEventsApi.list(tab, q, page),
    select: res => res.data,
  })
}

function useInvalidateAdminEvents() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'events'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
  }
}

export function useFlagEvent() {
  const invalidate = useInvalidateAdminEvents()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => adminEventsApi.flag(id, reason),
    onSuccess: invalidate,
  })
}

export function useUnflagEvent() {
  const invalidate = useInvalidateAdminEvents()
  return useMutation({
    mutationFn: (id: string) => adminEventsApi.unflag(id),
    onSuccess: invalidate,
  })
}

export function useRemoveEvent() {
  const invalidate = useInvalidateAdminEvents()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => adminEventsApi.remove(id, reason),
    onSuccess: invalidate,
  })
}
