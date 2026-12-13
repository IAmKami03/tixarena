import { useState } from 'react'
import { Lock, Minus, Plus, Ticket } from 'lucide-react'
import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import ActionBtn from '@/components/ui/action-btn'
import { GuestContactForm } from '@/components/guest-contact-form'
import { EMPTY_GUEST_CONTACT, isGuestContactValid, type GuestContact } from '@/components/guest-contact'
import type { TicketTier } from '@/routes/main/event-details/data'
import type { CheckoutState } from '@/routes/main/checkout/types'
import { formatTicketCodeForDisplay } from '@/features/tickets/adapters'
import type { CheckoutSuccessState } from '@/routes/main/checkout/success'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useRsvpFreeEvent } from '@/features/checkout/use-checkout'

const MAX_GUESTS_PER_RESERVATION = 4 // matches rsvpSchema on the backend

function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`
}

interface EventSummary {
  eventId: string
  slug: string
  title: string
  image: string
  dateLabel: string
  venue: string
  capacity?: number
  reservationsCount: number
}

// Free events have no ticket types at all (see event.controller.ts —
// TicketType.find only runs for type === 'paid'), so they get a completely
// different, one-click path: POST /tickets/rsvp/:eventId, no checkout page.
function FreeEventRsvp({ event }: { event: EventSummary }) {
  const navigate = useNavigate()
  const { isAuthenticated } = useCurrentUser()
  const rsvpMutation = useRsvpFreeEvent()
  const [guests, setGuests] = useState(1)
  const [guestContact, setGuestContact] = useState<GuestContact>(EMPTY_GUEST_CONTACT)

  const hasCapacity = typeof event.capacity === 'number'
  const spotsLeft = hasCapacity ? Math.max(event.capacity! - event.reservationsCount, 0) : undefined
  const isFull = spotsLeft === 0
  const maxGuests = Math.min(MAX_GUESTS_PER_RESERVATION, spotsLeft ?? MAX_GUESTS_PER_RESERVATION)
  const needsGuestDetails = !isAuthenticated && !isGuestContactValid(guestContact)

  const handleRsvp = () => {
    rsvpMutation.mutate(
      {
        eventId: event.eventId,
        guests,
        guest: isAuthenticated
          ? undefined
          : { guestName: guestContact.name, guestEmail: guestContact.email, guestPhone: guestContact.phone || undefined },
      },
      {
        onSuccess: ({ data: tickets }) => {
          toast.success(guests > 1 ? `You're in! ${guests} spots reserved.` : "You're in! Your reservation is confirmed.")
          const successState: CheckoutSuccessState = {
            eventTitle: event.title,
            orderCode: tickets[0]?.code ?? '',
            totalPaid: 'Free',
            buyerEmail: isAuthenticated ? '' : guestContact.email,
            isGuest: !isAuthenticated,
            tickets: tickets.map(ticket => ({
              id: ticket._id,
              type: 'free' as const,
              categoryIcon: Ticket,
              categoryLabel: 'Free event',
              tierLabel: 'Free',
              tierVariant: 'free' as const,
              title: event.title,
              date: event.dateLabel,
              time: '',
              entryLabel: 'General entry',
              venue: event.venue,
              attendeeName: ticket.attendeeName,
              admits: 1,
              ticketId: ticket.ticketId,
              ticketCode: formatTicketCodeForDisplay(ticket.code),
              statusNote: 'Free reservation · cancel anytime to release your spot.',
              secondaryAction: { label: 'Cancel RSVP', variant: 'destructive' as const },
            })),
          }
          navigate('/checkout/success', { state: successState })
        },
        onError: (err: Error) => toast.error(err.message),
      }
    )
  }

  return (
    <Card className="gap-4 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">Reserve your spot</h2>
        <Badge className="bg-amber-100 text-amber-700">Free</Badge>
      </div>

      {hasCapacity && (
        <div>
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">Spots left</span>
            <span className="font-semibold text-foreground">
              {spotsLeft} / {event.capacity}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-brand-green transition-all"
              style={{ width: `${Math.min((event.reservationsCount / event.capacity!) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border pt-4">
        <div>
          <p className="text-sm font-medium text-foreground">Guests</p>
          <p className="text-xs text-muted-foreground">Up to {MAX_GUESTS_PER_RESERVATION} per reservation</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border">
          <button
            type="button"
            onClick={() => setGuests(g => Math.max(g - 1, 1))}
            disabled={guests <= 1}
            aria-label="Decrease guests"
            className="flex size-7 items-center justify-center rounded-full text-foreground disabled:opacity-30"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="w-4 text-center text-sm font-medium tabular-nums">{guests}</span>
          <button
            type="button"
            onClick={() => setGuests(g => Math.min(g + 1, maxGuests))}
            disabled={guests >= maxGuests}
            aria-label="Increase guests"
            className="flex size-7 items-center justify-center rounded-full text-foreground disabled:opacity-30"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
        <span className="text-muted-foreground">Price</span>
        <span className="font-semibold text-brand-green">Free</span>
      </div>

      <p className="text-xs text-muted-foreground">
        No payment needed. You&apos;ll get a QR ticket to show at the door and you can cancel anytime to release your
        spot.
      </p>

      {!isAuthenticated && <GuestContactForm value={guestContact} onChange={setGuestContact} />}

      <ActionBtn
        text={isFull ? 'Fully booked' : 'Reserve my spot'}
        loading={rsvpMutation.isPending}
        disabled={isFull || needsGuestDetails}
        onClick={handleRsvp}
        classname="w-full bg-brand-green text-white hover:bg-brand-green/90 disabled:opacity-50"
      />

      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">✓ Free entry · Your QR admits 1</span>
        <span className="flex items-center gap-1.5">✓ Instant confirmation sent to your mail</span>
      </div>
    </Card>
  )
}

export function TicketSelector({ tiers, event }: { tiers: TicketTier[]; event: EventSummary }) {
  const navigate = useNavigate()
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  if (tiers.length === 0) {
    return <FreeEventRsvp event={event} />
  }

  const setQuantity = (tierId: string, delta: number) => {
    setQuantities(prev => ({ ...prev, [tierId]: Math.max((prev[tierId] ?? 0) + delta, 0) }))
  }

  const subtotal = tiers.reduce((sum, tier) => sum + tier.price * (quantities[tier.id] ?? 0), 0)
  // No added fee here on purpose — the platform's 5% commission comes out
  // of the organizer's payout on the backend (see calculateOrderTotals in
  // models/order.ts: total === subtotal), it was never meant to be an
  // extra charge on top of what the attendee pays. This used to compute
  // and display its own +5% "service fee" independently of that, which
  // didn't match what Paystack actually charged at checkout.
  const total = subtotal

  const handleSelectTickets = () => {
    const items = tiers
      .filter(tier => (quantities[tier.id] ?? 0) > 0)
      .map(tier => ({ ticketTypeId: tier.id, tierName: tier.name, quantity: quantities[tier.id], unitPrice: tier.price }))

    const checkoutState: CheckoutState = {
      eventId: event.eventId,
      eventSlug: event.slug,
      eventTitle: event.title,
      eventImage: event.image,
      eventDateLabel: event.dateLabel,
      eventVenue: event.venue,
      items,
      subtotal,
      total,
    }

    navigate('/checkout', { state: checkoutState })
  }

  return (
    <Card className="gap-4 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">Get tickets</h2>
        <Badge className="bg-amber-100 text-amber-700">Selling fast</Badge>
      </div>

      <div className="flex flex-col divide-y divide-border">
        {tiers.map(tier => (
          <div key={tier.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div>
              <p className="font-semibold text-foreground">{tier.name}</p>
              <p className="text-sm text-muted-foreground">{tier.description}</p>
              {tier.lowStockLabel && <p className="mt-1 text-xs text-amber-600">{tier.lowStockLabel}</p>}
              {tier.soldOut && <p className="mt-1 text-xs text-amber-600">Sold out</p>}
            </div>

            <div className="flex shrink-0 flex-col items-end gap-2">
              {tier.originalPrice ? (
                <span className="font-space text-sm text-muted-foreground line-through">{formatNaira(tier.originalPrice)}</span>
              ) : (
                <span className="font-space text-sm font-semibold text-foreground">{formatNaira(tier.price)}</span>
              )}

              {tier.soldOut ? null : (
                <div className="flex items-center gap-2 rounded-full border border-border">
                  <button
                    type="button"
                    onClick={() => setQuantity(tier.id, -1)}
                    disabled={!quantities[tier.id]}
                    aria-label={`Decrease ${tier.name} quantity`}
                    className="flex size-7 items-center justify-center rounded-full text-foreground disabled:opacity-30"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="w-4 text-center text-sm font-medium tabular-nums">{quantities[tier.id] ?? 0}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(tier.id, 1)}
                    aria-label={`Increase ${tier.name} quantity`}
                    className="flex size-7 items-center justify-center rounded-full text-foreground"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal</span>
          <span className="font-space">{formatNaira(subtotal)}</span>
        </div>
        <div className="flex justify-between text-base font-bold text-foreground">
          <span>Total</span>
          <span className="font-space">{formatNaira(total)}</span>
        </div>
      </div>

      <ActionBtn
        text="Select tickets"
        disabled={total === 0}
        onClick={handleSelectTickets}
        classname="w-full bg-brand-green text-white hover:bg-brand-green/90 disabled:opacity-50"
      />

      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Lock className="size-3" /> Secure checkout · Card, transfer &amp; USSD
        </span>
        <span className="flex items-center gap-1.5">✓ Every ticket is a unique QR — it can&apos;t be faked</span>
      </div>
    </Card>
  )
}
