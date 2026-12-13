import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApprovalsApi } from '@/features/admin-approvals/api'

const pendingEventsKey = (page: number) => ['admin', 'events', 'pending', page]
const pendingOrganizersKey = (page: number) => ['admin', 'organizers', 'pending', page]

export function useAdminPendingEvents(page = 1) {
  return useQuery({
    queryKey: pendingEventsKey(page),
    queryFn: () => adminApprovalsApi.listPendingEvents(page),
    select: res => res.data,
  })
}

export function useAdminEvent(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'events', id],
    queryFn: () => adminApprovalsApi.getEvent(id as string),
    select: res => res.data,
    enabled: Boolean(id),
  })
}

export function useAdminPendingOrganizers(page = 1) {
  return useQuery({
    queryKey: pendingOrganizersKey(page),
    queryFn: () => adminApprovalsApi.listPendingOrganizers(page),
    select: res => res.data,
  })
}

export function useAdminOrganizer(id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'organizers', id],
    queryFn: () => adminApprovalsApi.getOrganizer(id as string),
    select: res => res.data,
    enabled: Boolean(id),
  })
}

// One invalidation helper shared by all 4 approve/reject mutations below —
// every action here moves something off the pending list AND changes the
// counts Overview/the sidebar badges show, so both need refetching
// regardless of which specific action fired.
function useInvalidateApprovals() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'events'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'organizers'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
  }
}

export function useApproveEvent() {
  const invalidate = useInvalidateApprovals()
  return useMutation({
    mutationFn: (id: string) => adminApprovalsApi.approveEvent(id),
    onSuccess: invalidate,
  })
}

export function useRejectEvent() {
  const invalidate = useInvalidateApprovals()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => adminApprovalsApi.rejectEvent(id, reason),
    onSuccess: invalidate,
  })
}

export function useApproveOrganizer() {
  const invalidate = useInvalidateApprovals()
  return useMutation({
    mutationFn: (id: string) => adminApprovalsApi.approveOrganizer(id),
    onSuccess: invalidate,
  })
}

export function useRejectOrganizer() {
  const invalidate = useInvalidateApprovals()
  return useMutation({
    mutationFn: (id: string) => adminApprovalsApi.rejectOrganizer(id),
    onSuccess: invalidate,
  })
}
