import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminUsersApi, type AdminUsersTab } from '@/features/admin-users/api'

export function useAdminUsers(tab: AdminUsersTab, q: string, page = 1) {
  return useQuery({
    queryKey: ['admin', 'attendees', 'list', tab, q, page],
    queryFn: () => adminUsersApi.list(tab, q, page),
    select: res => res.data,
  })
}

export function useAdminUser(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'attendees', id],
    queryFn: () => adminUsersApi.get(id as string),
    select: res => res.data,
    enabled: Boolean(id),
  })
}

function useInvalidateUsers() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ['admin', 'attendees'] })
}

export function useSuspendAttendee() {
  const invalidate = useInvalidateUsers()
  return useMutation({ mutationFn: (id: string) => adminUsersApi.suspend(id), onSuccess: invalidate })
}

export function useUnsuspendAttendee() {
  const invalidate = useInvalidateUsers()
  return useMutation({ mutationFn: (id: string) => adminUsersApi.unsuspend(id), onSuccess: invalidate })
}
