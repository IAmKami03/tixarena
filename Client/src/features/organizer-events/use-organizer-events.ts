import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { organizerEventsApi } from '@/features/organizer-events/api'
import type { ApiLineupMember } from '@/features/events/types'
import type { EventInput, TicketTypeInput } from '@/features/organizer-events/types'

const myEventsKey = ['organizer', 'events', 'mine'] as const

export function useMyEvents() {
  return useQuery({
    queryKey: myEventsKey,
    queryFn: () => organizerEventsApi.listMine(),
    select: response => response.data,
  })
}

export function useMyEvent(eventId: string | undefined) {
  return useQuery({
    queryKey: ['organizer', 'events', eventId],
    queryFn: () => organizerEventsApi.getById(eventId as string),
    select: response => response.data,
    enabled: Boolean(eventId),
  })
}

export function useEventDashboard(eventId: string | undefined) {
  return useQuery({
    queryKey: ['organizer', 'events', eventId, 'dashboard'],
    queryFn: () => organizerEventsApi.getDashboard(eventId as string),
    select: response => response.data,
    enabled: Boolean(eventId),
  })
}

export function useCreateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: EventInput) => organizerEventsApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myEventsKey }),
  })
}

export function useUpdateEvent(eventId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: EventInput) => organizerEventsApi.update(eventId as string, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myEventsKey })
      queryClient.invalidateQueries({ queryKey: ['organizer', 'events', eventId] })
    },
  })
}

export function useSubmitEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (eventId: string) => organizerEventsApi.submit(eventId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myEventsKey }),
  })
}

export function useDeleteEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (eventId: string) => organizerEventsApi.delete(eventId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myEventsKey }),
  })
}

export function useDuplicateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (eventId: string) => organizerEventsApi.duplicate(eventId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myEventsKey }),
  })
}

export function useCancelEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ eventId, reason }: { eventId: string; reason: string }) => organizerEventsApi.cancel(eventId, reason),
    onSuccess: (_data, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: myEventsKey })
      queryClient.invalidateQueries({ queryKey: ['organizer', 'events', eventId] })
    },
  })
}

export function usePostponeEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ eventId, newStartDate, reason }: { eventId: string; newStartDate: string; reason?: string }) =>
      organizerEventsApi.postpone(eventId, { newStartDate, reason }),
    onSuccess: (_data, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: myEventsKey })
      queryClient.invalidateQueries({ queryKey: ['organizer', 'events', eventId] })
    },
  })
}

export function useUploadCoverImage() {
  return useMutation({ mutationFn: (file: File) => organizerEventsApi.uploadCoverImage(file) })
}

export function useUploadGalleryPhoto() {
  return useMutation({ mutationFn: (file: File) => organizerEventsApi.uploadGalleryPhoto(file) })
}

export function useUploadLineupPhoto() {
  return useMutation({
    mutationFn: (file: File) => organizerEventsApi.uploadLineupPhoto(file),
  })
}

export function useUpdateLineup(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (lineup: ApiLineupMember[]) => organizerEventsApi.updateLineup(eventId, lineup),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizer', 'events', eventId, 'dashboard'] })
      queryClient.invalidateQueries({ queryKey: myEventsKey })
      // The public event-details page, if this event's slug is cached, should
      // reflect the new lineup too. invalidateQueries does prefix matching by
      // default, so this catches eventDetailKeys.bySlug(anySlug) even though
      // this mutation only ever sees the event id, never the slug.
      queryClient.invalidateQueries({ queryKey: ['events', 'detail'] })
    },
  })
}

export function useTicketTypes(eventId: string | undefined) {
  return useQuery({
    queryKey: ['organizer', 'events', eventId, 'ticket-types'],
    queryFn: () => organizerEventsApi.listTicketTypes(eventId as string),
    select: response => response.data,
    enabled: Boolean(eventId),
  })
}

function invalidateTicketTypes(queryClient: ReturnType<typeof useQueryClient>, eventId: string) {
  queryClient.invalidateQueries({ queryKey: ['organizer', 'events', eventId, 'ticket-types'] })
  queryClient.invalidateQueries({ queryKey: ['organizer', 'events', eventId, 'dashboard'] })
  queryClient.invalidateQueries({ queryKey: myEventsKey })
}

export function useCreateTicketType(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: TicketTypeInput) => organizerEventsApi.createTicketType(eventId, input),
    onSuccess: () => invalidateTicketTypes(queryClient, eventId),
  })
}

export function useUpdateTicketType(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ticketTypeId, input }: { ticketTypeId: string; input: TicketTypeInput }) =>
      organizerEventsApi.updateTicketType(eventId, ticketTypeId, input),
    onSuccess: () => invalidateTicketTypes(queryClient, eventId),
  })
}

export function useDeleteTicketType(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ticketTypeId: string) => organizerEventsApi.deleteTicketType(eventId, ticketTypeId),
    onSuccess: () => invalidateTicketTypes(queryClient, eventId),
  })
}
