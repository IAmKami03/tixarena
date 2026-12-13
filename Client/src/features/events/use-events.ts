import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query'
import { categoriesKeys, eventDetailKeys, eventsKeys, fetchCategories, fetchEventBySlug, fetchEvents, fetchSpotlightEvents, reportEvent, spotlightEventsKeys } from '@/features/events/api'
import type { EventsFilters } from '@/features/events/types'

// The Explore page already has a "Load more events" button rather than
// numbered pages, so this is an infinite query: each page appends to the
// last instead of replacing it. `filters` sits in the query key, so
// changing any filter starts a fresh page-1 fetch automatically — no
// manual reset needed.
export function useEventsInfinite(filters: EventsFilters, limit = 9) {
  return useInfiniteQuery({
    queryKey: [...eventsKeys.list(filters), limit],
    queryFn: ({ pageParam }) => fetchEvents(filters, pageParam, limit),
    initialPageParam: 1,
    getNextPageParam: lastPage => (lastPage.meta.hasMore ? lastPage.meta.currentPage + 1 : undefined),
  })
}

export function useCategories() {
  return useQuery({
    queryKey: categoriesKeys.all,
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000, 
  })
}

export function useEventDetail(slug: string | undefined) {
  return useQuery({
    queryKey: eventDetailKeys.bySlug(slug ?? ''),
    queryFn: () => fetchEventBySlug(slug as string),
    enabled: Boolean(slug),
    retry: false, // a 404 (event not found / not approved) shouldn't retry — show "not found" immediately
  })
}

// Single-page (non-infinite) query for Home's carousels — same filters
// object as Explore, just without the "load more" pagination behaviour.
export function useFeaturedEvents(filters: EventsFilters, limit = 8) {
  return useQuery({
    queryKey: [...eventsKeys.list(filters), 'page-1', limit],
    queryFn: () => fetchEvents(filters, 1, limit),
  })
}

// Home's Hero, Home's "Featured This Week", and Explore's spotlight card —
// each backed by GET /events/spotlight for the matching placement, which
// returns only events actually promoted for it (never backfilled). An
// empty result is expected/normal when nobody's currently promoting that
// placement — callers should hide the section rather than treat it as an
// error.
export function useSpotlightEvents(placement: 'hero' | 'featured' | 'spotlight', limit = 8) {
  return useQuery({
    queryKey: [...spotlightEventsKeys.placement(placement), limit],
    queryFn: () => fetchSpotlightEvents(placement, limit),
  })
}

export function useRelatedEvents(categoryId: string | undefined, excludeSlug: string, limit = 3) {
  return useQuery({
    queryKey: ['events', 'related', categoryId, excludeSlug],
    queryFn: async () => {
      const page = await fetchEvents({ category: [categoryId as string] }, 1, limit + 1)
      return page.events.filter(e => e.slug !== excludeSlug).slice(0, limit)
    },
    enabled: Boolean(categoryId),
  })
}

export function useReportEvent() {
  return useMutation({
    mutationFn: ({ eventId, targetType, reason }: { eventId: string; targetType: 'event' | 'organizer'; reason: string }) =>
      reportEvent(eventId, targetType, reason),
  })
}
