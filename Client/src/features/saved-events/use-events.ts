import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { savedEventsApi } from '@/features/saved-events/api'

export const savedEventsKey = ['saved-events'] as const

export function useSavedEvents() {
  return useQuery({
    queryKey: savedEventsKey,
    queryFn: () => savedEventsApi.list(),
    select: response => response.data,
  })
}

// Shared by every EventCard heart button — Explore, Home, Event Details, and
// this page itself — so saving/unsaving anywhere keeps the Saved Events list
// in sync instead of each page tracking its own local, disconnected state.
export function useToggleSaveEvent() {
  const queryClient = useQueryClient()

  const save = useMutation({
    mutationFn: (eventId: string) => savedEventsApi.save(eventId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: savedEventsKey }),
  })

  const unsave = useMutation({
    mutationFn: (eventId: string) => savedEventsApi.unsave(eventId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: savedEventsKey }),
  })

  return {
    toggle: (eventId: string, isSaved: boolean) => (isSaved ? unsave.mutate(eventId) : save.mutate(eventId)),
    isPending: save.isPending || unsave.isPending,
  }
}
