import { Check } from 'lucide-react'
import { Music } from 'lucide-react'
import { Link, useLocation, Navigate } from 'react-router'
import { TicketCard, type TicketCardData } from '@/components/ticket-card'
import { useCancelReservation, useRequestRefund } from '@/features/tickets/use-tickets'

export interface CheckoutSuccessState {
  eventTitle: string
  orderCode: string
  // 'Free' for an RSVP confirmation, or a formatted amount like '₦31,500'
  // for a paid order — see FreeEventRsvp and Checkout for the two callers.
  totalPaid: string
  buyerEmail: string
  isGuest: boolean
  tickets: (TicketCardData & { type: 'free' | 'paid' })[]
}

// Fallback demo data — used if someone lands here without coming through a
// real checkout (e.g. testing the page directly). Once checkout is fully
// wired, this page always receives real state from the payment redirect.
const DEMO_STATE: CheckoutSuccessState = {
  eventTitle: 'Afrobeats Night Market',
  orderCode: 'EVT-9FQ2',
  totalPaid: '₦31,500',
  buyerEmail: 'ada@gmail.com',
  isGuest: false,
  tickets: [
    {
      id: 'ticket-1',
      type: 'paid',
      categoryIcon: Music,
      categoryLabel: 'Concert',
      tierLabel: 'Regular',
      tierVariant: 'outline',
      title: 'Afrobeats Night Market',
      date: 'Sat 14 Feb',
      time: '6:00 PM',
      entryLabel: 'Gate B',
      venue: 'Muri Okunola Park, VI',
      attendeeName: 'Ada Okafor',
      admits: 1,
      ticketId: '0001',
      ticketCode: 'EVT-8FQ2',
      statusNote: 'Refunds Allowed until 3 days before the event.',
      secondaryAction: { label: 'Request refund', variant: 'destructive' },
    },
    {
      id: 'ticket-2',
      type: 'paid',
      categoryIcon: Music,
      categoryLabel: 'Concert',
      tierLabel: 'Regular',
      tierVariant: 'outline',
      title: 'Afrobeats Night Market',
      date: 'Sat 14 Feb',
      time: '6:00 PM',
      entryLabel: 'Gate B',
      venue: 'Muri Okunola Park, VI',
      attendeeName: 'Ada Okafor',
      admits: 1,
      ticketId: '0002',
      ticketCode: 'EVT-8FQ2',
      statusNote: 'Refunds Allowed until 3 days before the event.',
      secondaryAction: { label: 'Request refund', variant: 'destructive' },
    },
  ],
}

export default function CheckoutSuccess() {
  const location = useLocation()
  const state = (location.state as CheckoutSuccessState | null) ?? DEMO_STATE
  const refundMutation = useRequestRefund()
  const cancelMutation = useCancelReservation()

  const handleSecondaryAction = (ticketId: string, type: 'free' | 'paid') => {
    const confirmed = window.confirm(
      type === 'paid' ? 'Request a refund for this ticket?' : 'Cancel this RSVP and release your spot?'
    )
    if (!confirmed) return
    if (type === 'paid') {
      refundMutation.mutate({ ticketId })
    } else {
      cancelMutation.mutate(ticketId)
    }
  }

  // Guard against someone landing here with no order at all, once this is
  // wired to a real payment redirect — for now, DEMO_STATE covers direct visits.
  if (!state.tickets.length) {
    return <Navigate to="/explore" replace />
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="flex flex-col items-center text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-brand-green text-white">
          <Check className="size-7" strokeWidth={3} />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-foreground">You&apos;re in!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your {state.tickets.length} tickets to <span className="font-semibold text-foreground">{state.eventTitle}</span> are confirmed.
        </p>
        <p className="mt-1 text-xs text-muted-foreground uppercase">
          Order · {state.orderCode} · {state.totalPaid === 'Free' ? 'Free' : `${state.totalPaid} paid`}
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-10">
        {state.tickets.map(ticket => (
          <TicketCard key={ticket.id} ticket={ticket} onSecondaryAction={() => handleSecondaryAction(ticket.id, ticket.type)} />
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        A copy has been sent to <span className="font-medium text-foreground">{state.buyerEmail}</span>.{' '}
        {state.isGuest ? (
          <>
            You can find these anytime at{' '}
            <Link to="/track-tickets" className="font-medium text-brand-green">
              Track your tickets
            </Link>
            .
          </>
        ) : (
          'Tickets are also saved to your account.'
        )}
      </p>
    </div>
  )
}
