export interface CheckoutLineItem {
  ticketTypeId: string
  tierName: string
  quantity: number
  unitPrice: number
}

/** Passed via router state from Event Details' TicketSelector to /checkout. */
export interface CheckoutState {
  eventId: string
  eventSlug: string
  eventTitle: string
  eventImage: string
  eventDateLabel: string
  eventVenue: string
  items: CheckoutLineItem[]
  subtotal: number
  total: number
}
