import { api } from '@/lib/api'
import type { ApiOrder, CheckoutItemInput, GuestContactInput, InitializeCheckoutResponse } from '@/features/checkout/types'

export interface RsvpTicketResult {
  _id: string
  // Human-readable ticket identifier generated server-side — see
  // features/tickets/types.ts for why this exists separately from `_id`.
  ticketId: string
  code: string
  attendeeName: string
  status: string
}

export const checkoutApi = {
  initialize: (eventId: string, items: CheckoutItemInput[], guest?: GuestContactInput) =>
    api.post<InitializeCheckoutResponse>(`/tickets/checkout/${eventId}`, { items, ...guest }),

  rsvpFree: (eventId: string, guests?: number, guest?: GuestContactInput) =>
    api.post<RsvpTicketResult[]>(`/tickets/rsvp/${eventId}`, { guests, ...guest }),

  getOrderByReference: (reference: string) => api.get<ApiOrder>(`/tickets/orders/${reference}`),
}
