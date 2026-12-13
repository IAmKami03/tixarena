import type { ApiTicket } from '@/features/tickets/types'

export interface CheckoutItemInput {
  ticketTypeId: string
  quantity: number
}

// Only sent when there's no logged-in session — see resolveAttendeeInfo on
// the backend, which is what actually decides whether these are required.
export interface GuestContactInput {
  guestName?: string
  guestEmail?: string
  guestPhone?: string
}

export interface InitializeCheckoutResponse {
  orderId: string
  reference: string
  authorizationUrl: string
  total: number
}

export interface ApiOrderItem {
  ticketType: string
  quantity: number
  unitPrice: number
}

// Mirrors server/src/models/order.ts, event populated per getOrderByReference.
export interface ApiOrder {
  _id: string
  event: { _id: string; title: string; slug: string; startDate: string; venue: { name: string; city: string }; coverImage?: string }
  items: ApiOrderItem[]
  subtotal: number
  platformFee: number
  organizerEarnings: number
  total: number
  status: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
  paystackReference: string
  paidAt?: string
  // Only populated once status is 'paid' — the tickets actually issued for
  // this order. Included directly so the checkout callback page doesn't
  // need a logged-in session to find them (see getOrderByReference).
  tickets: ApiTicket[]
}
