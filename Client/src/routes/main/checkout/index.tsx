import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { toast } from 'react-toastify'
import { Card } from '@/components/ui/card'
import ActionBtn from '@/components/ui/action-btn'
import { GuestContactForm } from '@/components/guest-contact-form'
import { EMPTY_GUEST_CONTACT, isGuestContactValid, type GuestContact } from '@/components/guest-contact'
import { cn } from '@/lib/utils'
import type { CheckoutState } from '@/routes/main/checkout/types'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useInitializeCheckout } from '@/features/checkout/use-checkout'

const PAYMENT_METHODS = ['Card', 'Bank Transfer', 'USSD', 'Bank', 'QR Card']

function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`
}

export default function Checkout() {
  const location = useLocation()
  const state = location.state as CheckoutState | null
  const { isAuthenticated } = useCurrentUser()
  const [guestContact, setGuestContact] = useState<GuestContact>(EMPTY_GUEST_CONTACT)

  const mutation = useInitializeCheckout()

  // No mock fallback here on purpose (unlike the auth pages) — checkout
  // needs a real eventId + real ticketTypeIds to call the backend at all,
  // and those only exist coming from Event Details' TicketSelector.
  if (!state) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">Nothing to check out</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Pick your tickets from an event page first, then come back here.
        </p>
        <Link to="/explore" className="mt-6 inline-block">
          <ActionBtn text="Browse events" classname="bg-brand-green text-white hover:bg-brand-green/90" />
        </Link>
      </div>
    )
  }

  const needsGuestDetails = !isAuthenticated && !isGuestContactValid(guestContact)

  const handlePay = () => {
    mutation.mutate(
      {
        eventId: state.eventId,
        items: state.items.map(item => ({ ticketTypeId: item.ticketTypeId, quantity: item.quantity })),
        guest: isAuthenticated
          ? undefined
          : { guestName: guestContact.name, guestEmail: guestContact.email, guestPhone: guestContact.phone || undefined },
      },
      {
        onSuccess: ({ data }) => {
          // Full-page redirect to Paystack's hosted payment page — not an
          // API call the SPA can complete client-side. Paystack redirects
          // back to /checkout/callback once the person finishes paying.
          window.location.href = data.authorizationUrl
        },
        onError: (err: Error) => toast.error(err.message),
      }
    )
  }

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-8 sm:px-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link to={`/events/${state.eventSlug}`} className="hover:text-foreground">
          {state.eventTitle}
        </Link>
        <span>›</span>
        <span className="text-foreground">Checkout</span>
      </nav>

      <div className="mt-4 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-brand-mint text-brand-green">
          <ShoppingBag className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Checkout</h1>
          <p className="text-sm text-muted-foreground">Review your order and complete payment</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-8 lg:col-span-2">
          <div>
            <p className="flex items-center gap-2 font-semibold text-foreground">
              <span className="flex size-5 items-center justify-center rounded-full bg-brand-green text-xs text-white">1</span>
              Your tickets
            </p>
            {isAuthenticated ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Tickets will be issued to the email on your account. You can view and manage them anytime from{' '}
                <Link to="/tickets" className="font-medium text-brand-green">
                  My tickets
                </Link>
                .
              </p>
            ) : (
              <div className="mt-3">
                <GuestContactForm value={guestContact} onChange={setGuestContact} />
              </div>
            )}
          </div>

          <div>
            <p className="flex items-center gap-2 font-semibold text-foreground">
              <span className="flex size-5 items-center justify-center rounded-full bg-brand-green text-xs text-white">2</span>
              Payment
            </p>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-brand-green bg-brand-mint/50 p-4">
              <span className="flex h-8 items-center rounded-md bg-background px-2 text-sm font-semibold text-[#0BA4DB]">
                paystack
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Pay securely with paystack</p>
                <p className="text-xs text-muted-foreground">
                  Card, bank transfer, USSD, bank &amp; QR — choose how to pay on Paystack's page next.
                </p>
              </div>
              <span className="flex size-6 items-center justify-center rounded-full bg-brand-green text-white">✓</span>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">Paystack supports</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PAYMENT_METHODS.map(method => (
                <span key={method} className={cn('rounded-full border border-border px-4 py-2 text-sm text-muted-foreground')}>
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <Card className="gap-4 p-5">
            <img src={state.eventImage} alt={state.eventTitle} className="aspect-21/9 rounded-t-lg w-full object-cover"  />
            <div>
              <p className="font-semibold text-foreground">{state.eventTitle}</p>
              <p className="text-sm text-muted-foreground">{state.eventDateLabel} · {state.eventVenue}</p>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
              {state.items.map(item => (
                <div key={item.ticketTypeId} className="flex justify-between text-muted-foreground">
                  <span>{item.tierName} x {item.quantity}</span>
                  <span className="font-space">{formatNaira(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between text-base font-bold text-foreground">
                <span>Total</span>
                <span className="font-space">{formatNaira(state.total)}</span>
              </div>
            </div>

            <ActionBtn
              text={`Pay ${formatNaira(state.total)}`}
              onClick={handlePay}
              loading={mutation.isPending}
              disabled={needsGuestDetails}
              classname="w-full bg-brand-green text-white hover:bg-brand-green/90 disabled:opacity-50"
            />
            <p className="text-center text-xs text-muted-foreground">Secured by Paystack · Money held until the event</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
