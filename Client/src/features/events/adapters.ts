import type { EventCardData } from '@/components/event-card'
import type { ApiEvent, ApiEventDetail, ApiLineupMember, ApiTicketType } from '@/features/events/types'
import type { TicketTier } from '@/routes/main/event-details/data'

const nairaFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

const dateLabelFormatter = new Intl.DateTimeFormat('en-NG', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

// EventCard was built against static mock data (image, price, dateLabel as
// pre-formatted strings; venue as a plain string; refNumber as a display
// code). The API returns coverImage/minPrice/startDate/venue-object/_id
// instead — this is the one place that difference gets reconciled, so no
// component has to know both shapes.
export function mapEventToCard(event: ApiEvent): EventCardData {
  return {
    _id: event._id,
    slug: event.slug,
    image: event.coverImage || '/events/images.jpg',
    refNumber: event._id.slice(-4).toUpperCase(),
    category: event.category?.name ?? 'Event',
    title: event.title,
    dateLabel: dateLabelFormatter.format(new Date(event.startDate)),
    venue: event.venue?.name ?? event.venue?.city ?? '',
    price: event.type === 'free' ? 'Free' : nairaFormatter.format(event.minPrice),
    featured: event.isPromoted,
  }
}

export interface EventDetailOrganizer {
  name: string
  initials: string
  verified: boolean
}

// Leaner than the old mock EventDetail — every field here has a real
// backend source. Per-organizer follower/event counts are the one thing
// the old mock had that still has no backend equivalent; that section
// stays hidden rather than showing fabricated data. `tags` used to be in
// that same boat but now maps to Event.tags (see event.controller.ts).
export interface EventDetailView {
  slug: string
  eventId: string
  image: string
  badgeLabel: string
  isPromoted: boolean
  title: string
  type: 'free' | 'paid'
  dateLabel: string
  venue: string
  location: string
  locationSub: string
  address: string
  description: string
  breadcrumb: string[]
  organizer: EventDetailOrganizer
  goodToKnow: string[]
  ticketTiers: TicketTier[]
  capacity?: number
  reservationsCount: number
  lineup: ApiLineupMember[]
  tags: string[]
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-NG', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'EV'
}

export function mapTicketTypeToTier(ticketType: ApiTicketType): TicketTier {
  const remaining = ticketType.quantity - ticketType.quantitySold
  return {
    id: ticketType._id,
    name: ticketType.name,
    description: ticketType.description ?? '',
    price: ticketType.price,
    soldOut: remaining <= 0,
    lowStockLabel: remaining > 0 && remaining <= 10 ? `Only ${remaining} left` : undefined,
  }
}

export function mapApiEventDetailToView(event: ApiEventDetail): EventDetailView {
  const organizerName = event.organizer.organizerProfile?.businessName || event.organizer.fullname

  const goodToKnow: string[] = []
  if (event.refundPolicy?.type === 'refund-until-days-before' && event.refundPolicy.daysBefore) {
    goodToKnow.push(`Refunds available up to ${event.refundPolicy.daysBefore} day(s) before the event`)
  } else if (event.refundPolicy?.type === 'no-refunds') {
    goodToKnow.push('This event is non-refundable')
  }
  if (event.type === 'paid') {
    goodToKnow.push('Every ticket is a unique QR — screenshots from someone else\'s ticket won\'t work')
  }

  return {
    slug: event.slug,
    eventId: event._id,
    image: event.coverImage || '/events/images.jpg',
    badgeLabel: event.isPromoted
      ? 'Featured'
      : `${event.type === 'free' ? 'Free' : 'Paid'} · ${event.category?.name || 'Event'}`,
    isPromoted: event.isPromoted,
    title: event.title,
    type: event.type,
    dateLabel: dateTimeFormatter.format(new Date(event.startDate)),
    venue: event.venue?.name ?? '',
    location: event.venue?.name ?? '',
    locationSub: [event.venue?.city, event.venue?.state].filter(Boolean).join(', '),
    address: [event.venue?.address, event.venue?.city, event.venue?.state].filter(Boolean).join(', '),
    description: event.description,
    breadcrumb: ['Explore', event.category?.name || 'Events', event.title],
    organizer: {
      name: organizerName,
      initials: initialsFromName(organizerName),
      verified: event.organizer.organizerProfile?.approvalStatus === 'approved',
    },
    goodToKnow,
    ticketTiers: (event.ticketTypes ?? []).map(mapTicketTypeToTier),
    capacity: event.capacity,
    reservationsCount: event.reservationsCount,
    lineup: event.lineup ?? [],
    tags: event.tags ?? [],
  }
}
