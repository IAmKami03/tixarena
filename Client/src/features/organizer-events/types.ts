import type { ApiLineupMember } from '@/features/events/types'

export type EventStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'cancelled' | 'postponed'

export interface ApiEventVenue {
  name: string
  address: string
  city: string
  state?: string
}

// listMyEvents returns full, unprojected Event documents (see
// event.controller.ts) — this only picks what the list page + wizard use.
export interface ApiMyEvent {
  _id: string
  title?: string
  slug: string
  description?: string
  category?: { _id: string; name: string }
  status: EventStatus
  type: 'free' | 'paid'
  coverImage?: string
  venue?: ApiEventVenue
  isOnline: boolean
  onlinePlatform?: string
  onlineJoinLink?: string
  startDate?: string
  endDate?: string
  capacity?: number
  reservationsCount: number
  ticketsSoldCount: number
  revenueTotal: number
  lineup: ApiLineupMember[]
  gallery: string[]
  tags?: string[]
  agePolicy?: string
  refundPolicy?: { type: 'no-refunds' | 'refund-until-days-before'; daysBefore?: number }
  rejectionReason?: string
}

export interface MyEventsPage {
  events: ApiMyEvent[]
  meta: { currentPage: number; limit: number; total: number; totalPages: number; hasMore: boolean }
}

export interface EventDashboardTicketType {
  _id: string
  name: string
  price: number
  quantity: number
  quantitySold: number
  quantityRemaining: number
  purchaseLimitPerPerson: number
  isActive: boolean
}

export interface EventDashboardAttendee {
  _id: string
  attendeeName: string
  code: string
  status: 'valid' | 'checked_in' | 'cancelled' | 'refunded'
  ticketTypeName: string
}

export interface EventDashboard {
  event: {
    _id: string
    title?: string
    slug: string
    description?: string
    status: EventStatus
    type: 'free' | 'paid'
    category?: string
    coverImage?: string
    startDate?: string
    isOnline: boolean
    venue?: ApiEventVenue
    lineup: ApiLineupMember[]
    isPromoted: boolean
    promotionStatus?: 'pending' | 'approved' | 'rejected'
  }
  reservationsCount: number
  capacity: number | null
  capacityRemaining: number | null
  ticketsSoldCount: number
  revenueTotal: number
  checkedInCount: number
  recentAttendees: EventDashboardAttendee[]
  ticketTypes: EventDashboardTicketType[]
  payout: { amountDue: number }
}

export interface ApiTicketType {
  _id: string
  name: string
  description?: string
  price: number
  quantity: number
  quantitySold: number
  purchaseLimitPerPerson: number
  isActive: boolean
}

export interface TicketTypeInput {
  name?: string
  description?: string
  price?: number
  quantity?: number
  purchaseLimitPerPerson?: number
}

export interface EventInput {
  type?: 'free' | 'paid'
  title?: string
  description?: string
  category?: string
  coverImage?: string
  venue?: ApiEventVenue
  isOnline?: boolean
  onlinePlatform?: string
  onlineJoinLink?: string
  startDate?: string
  endDate?: string
  capacity?: number
  refundPolicy?: { type: 'no-refunds' | 'refund-until-days-before'; daysBefore?: number }
  lineup?: { name: string; role?: string; imageUrl?: string }[]
  gallery?: string[]
  tags?: string[]
  agePolicy?: string
}
