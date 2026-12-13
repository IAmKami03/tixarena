import type { ApiMyEvent } from '@/features/organizer-events/types'

export type EventDisplayStatus = 'draft' | 'pending_approval' | 'rejected' | 'cancelled' | 'postponed' | 'sold_out' | 'live' | 'past'

export const STATUS_LABEL: Record<EventDisplayStatus, string> = {
  draft: 'Draft',
  pending_approval: 'Pending',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  postponed: 'Postponed',
  sold_out: 'Sold out',
  live: 'Live',
  past: 'Past',
}

/**
 * Mirrors deriveEventDisplayStatus in lib/eventStatus.ts on the server —
 * kept in sync manually since listMyEvents returns raw events (status,
 * dates, sold counts) rather than a pre-computed display status the way
 * getOrganizerOverview's recentEvents does.
 */
export function deriveEventDisplayStatus(event: Pick<ApiMyEvent, 'status' | 'startDate' | 'endDate' | 'capacity' | 'ticketsSoldCount' | 'reservationsCount' | 'type'>): EventDisplayStatus {
  if (event.status !== 'approved') {
    return event.status as EventDisplayStatus
  }

  const soldCount = event.type === 'free' ? event.reservationsCount : event.ticketsSoldCount
  if (event.capacity && soldCount >= event.capacity) {
    return 'sold_out'
  }

  const endsAt = event.endDate ?? event.startDate
  if (endsAt && new Date(endsAt).getTime() < Date.now()) {
    return 'past'
  }

  return 'live'
}

export const FILTER_TABS: { value: 'all' | EventDisplayStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'live', label: 'Live' },
  { value: 'draft', label: 'Draft' },
  { value: 'sold_out', label: 'Sold out' },
  { value: 'postponed', label: 'Postponed' },
  { value: 'past', label: 'Past' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
]
