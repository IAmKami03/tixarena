// Mirrors server/src/models/event.ts + category.ts as they come back over
// the wire (populated, lean, JSON-serialized — dates are ISO strings, not
// Date objects, and `category` is populated to {_id, name, slug}).

export interface ApiCategory {
  _id: string
  name: string
  slug: string
  isActive: boolean
  // Only present on the public listing (GET /categories) — counts
  // approved events in that category. See listPublicCategories.
  eventCount?: number
}

export interface ApiEvent {
  _id: string
  slug: string
  title: string
  description: string
  category: Pick<ApiCategory, '_id' | 'name' | 'slug'>
  type: 'free' | 'paid'
  coverImage?: string
  venue: { name: string; address: string; city: string; state?: string }
  startDate: string
  endDate?: string
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'cancelled' | 'postponed'
  isPromoted: boolean
  minPrice: number
  capacity?: number
  reservationsCount: number
  ticketsSoldCount: number
  // Organizer-chosen keywords shown as pills on the event page (e.g.
  // "Afrobeats", "Outdoor", "18+") — see Event.tags in the server model.
  tags?: string[]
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

export interface ApiRefundPolicy {
  type: 'no-refunds' | 'refund-until-days-before'
  daysBefore?: number
}

// GET /events/:slug returns everything ApiEvent has, plus a populated
// organizer, the refund policy, and the event's ticket types (paid events
// only — free events get an empty array).
export interface ApiLineupMember {
  _id: string
  name: string
  role: string
  imageUrl?: string
}

export interface ApiEventDetail extends ApiEvent {
  organizer: { _id: string; fullname: string; organizerProfile?: { businessName?: string; approvalStatus?: string } }
  refundPolicy?: ApiRefundPolicy
  ticketTypes: ApiTicketType[]
  lineup: ApiLineupMember[]
}

export interface PaginationMeta {
  currentPage: number
  limit: number
  total: number
  totalPages: number
  hasMore: boolean
}

export interface EventsPage {
  events: ApiEvent[]
  meta: PaginationMeta
}

// Everything GET /api/v1/events understands — see listPublicEvents in
// server/src/controllers/event.controller.ts. Keep this in sync with that
// handler; it's the single source of truth for what the backend accepts.
export interface EventsFilters {
  q?: string
  category?: string[] // Event.category ids, sent as a comma-joined string
  city?: string
  type?: 'free' | 'paid'
  when?: 'today' | 'this-weekend' | 'this-week' | 'this-month'
  minPrice?: number
  maxPrice?: number
  sort?: 'date' | 'price-asc' | 'price-desc' // omit for the default "trending" order
}
