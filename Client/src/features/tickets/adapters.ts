import { Ticket as TicketIcon } from 'lucide-react'
import type { TicketCardData } from '@/components/ticket-card'
import type { ApiTicket } from '@/features/tickets/types'

const dateFormatter = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
const timeFormatter = new Intl.DateTimeFormat('en-NG', { hour: 'numeric', minute: '2-digit', hour12: true })

function statusNote(ticket: ApiTicket): string {
  switch (ticket.status) {
    case 'cancelled':
      return 'Cancelled.'
    case 'refunded':
      return 'Refunded.'
    case 'checked_in':
      return 'Checked in — enjoy the event!'
    default:
      if (ticket.hasPendingRefundRequest) return 'Refund requested — pending review.'
      return ticket.type === 'free' ? 'Free reservation · cancel anytime to release your spot.' : 'Valid ticket.'
  }
}

/**
 * The real ticket.code is a long, random secret (EVT-TKT-<32 hex chars>) —
 * exactly what the QR encodes, but far too long for the card's short
 * "reference code" line (it was overflowing the stub column). This is
 * display-only: shortens it to the EVT-XXXXXX look the design always
 * intended, never used for the actual scan/check-in, which still reads
 * ticket.code in full via the QR image.
 */
export function formatTicketCodeForDisplay(code: string): string {
  return `EVT-${code.slice(-6).toUpperCase()}`
}

// myTickets doesn't populate event.category (see event.controller.ts), so
// there's no real category icon/label to show here — a generic ticket icon
// stands in rather than guessing.
export function mapTicketToCard(ticket: ApiTicket): TicketCardData & { type: 'free' | 'paid' } {
  const startDate = new Date(ticket.event.startDate)

  return {
    id: ticket._id,
    type: ticket.type,
    categoryIcon: TicketIcon,
    categoryLabel: ticket.type === 'free' ? 'Free event' : 'Ticket',
    tierLabel: ticket.ticketType?.name ?? (ticket.type === 'free' ? 'Free' : 'Paid'),
    tierVariant: ticket.type === 'free' ? 'free' : 'outline',
    title: ticket.event.title,
    date: dateFormatter.format(startDate),
    time: timeFormatter.format(startDate),
    entryLabel: 'General entry',
    venue: [ticket.event.venue?.name, ticket.event.venue?.city].filter(Boolean).join(', '),
    attendeeName: ticket.attendeeName,
    admits: 1,
    ticketId: ticket.ticketId,
    ticketCode: formatTicketCodeForDisplay(ticket.code),
    statusNote: statusNote(ticket),
    secondaryAction:
      ticket.status === 'valid' && !(ticket.type === 'paid' && ticket.hasPendingRefundRequest)
        ? ticket.type === 'paid'
          ? { label: 'Request refund', variant: 'destructive' }
          : { label: 'Cancel RSVP', variant: 'destructive' }
        : undefined,
  }
}
