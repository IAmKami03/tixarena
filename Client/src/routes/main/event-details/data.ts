// The only thing left here is TicketTier — this file used to also hold a
// full mock EventDetail generator (AFROBEATS_DETAIL, generateDetail,
// EVENTS, getRelatedEvents) built on top of the mock card data in
// explore/data.ts and home/data.ts, none of which are imported anywhere
// anymore now that the event details page uses real API data
// (features/events/adapters.ts + use-events.ts). Removed rather than kept
// around unused — it was failing the TypeScript build once EventCardData
// gained a required _id field the mock objects never had.
export interface TicketTier {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  soldOut?: boolean
  lowStockLabel?: string
}
