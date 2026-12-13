import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from '@/features/notifications/api'
import { useCurrentUser } from '@/features/auth/use-auth'

const NOTIFICATIONS_KEY = ['notifications']

/**
 * Polling rather than a websocket/SSE connection — simplest thing that
 * works for a "new stuff since you last looked" bell, and this app has no
 * other realtime infrastructure to piggyback on. `enabled: isAuthenticated`
 * so this never fires for a signed-out visitor on the public site.
 */
export function useNotifications(page = 1) {
  const { isAuthenticated } = useCurrentUser()
  return useQuery({
    queryKey: [...NOTIFICATIONS_KEY, page],
    queryFn: () => notificationsApi.list(page),
    select: res => res.data,
    enabled: isAuthenticated,
    refetchInterval: 60 * 1000,
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  })
}
