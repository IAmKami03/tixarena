import { api } from '@/lib/api'
import type { ApiCategory, ApiEvent, ApiEventDetail, EventsFilters, EventsPage } from '@/features/events/types'

// Turns the filter object into query params matching what
// listPublicEvents (server/src/controllers/event.controller.ts) reads off
// req.query. Keys with no value are simply omitted — never sent as "".
function toQueryParams(filters: EventsFilters, page: number, limit: number) {
  return {
    page,
    limit,
    q: filters.q || undefined,
    category: filters.category?.length ? filters.category.join(',') : undefined,
    city: filters.city || undefined,
    type: filters.type,
    when: filters.when,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    sort: filters.sort,
  }
}

export const eventsKeys = {
  all: ['events'] as const,
  list: (filters: EventsFilters) => [...eventsKeys.all, 'list', filters] as const,
}

export async function fetchEvents(filters: EventsFilters, page: number, limit = 9): Promise<EventsPage> {
  const { data } = await api.get<EventsPage>('/events', toQueryParams(filters, page, limit))
  return data
}

// Powers Home's Hero + "Featured This Week" and Explore's spotlight card —
// mirrors GET /events/spotlight (getSpotlightEvents in event.controller.ts),
// which returns ONLY events actively promoted for the requested placement,
// never backfilled with unpromoted events.
export const spotlightEventsKeys = {
  all: ['events', 'spotlight'] as const,
  placement: (placement: 'hero' | 'featured' | 'spotlight') => [...spotlightEventsKeys.all, placement] as const,
}

export async function fetchSpotlightEvents(placement: 'hero' | 'featured' | 'spotlight', limit = 8): Promise<{ events: ApiEvent[] }> {
  const { data } = await api.get<{ events: ApiEvent[] }>('/events/spotlight', { placement, limit })
  return data
}

export const eventDetailKeys = {
  bySlug: (slug: string) => ['events', 'detail', slug] as const,
}

export async function fetchEventBySlug(slug: string): Promise<ApiEventDetail> {
  const { data } = await api.get<ApiEventDetail>(`/events/${slug}`)
  return data
}

export const categoriesKeys = {
  all: ['categories'] as const,
}

export async function fetchCategories(): Promise<ApiCategory[]> {
  const { data } = await api.get<ApiCategory[]>('/categories')
  return data
}

export async function reportEvent(eventId: string, targetType: 'event' | 'organizer', reason: string): Promise<void> {
  await api.post(`/events/${eventId}/report`, { targetType, reason })
}
