import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { Loader2, XCircle } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useOrderStatus } from '@/features/checkout/use-checkout'
import { mapTicketToCard } from '@/features/tickets/adapters'
import type { CheckoutSuccessState } from '@/routes/main/checkout/success'
import { cn } from '@/lib/utils'

// Matches useOrderStatus's own polling ceiling (~40s at 2s/poll) plus a
// little slack for the in-flight request itself — once we're past this
// and still 'pending', the polling loop has already given up on its own,
// so the copy should stop implying it's still actively checking.
const POLL_GIVE_UP_MS = 45_000

function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`
}

export default function CheckoutCallback() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { isAuthenticated } = useCurrentUser()
  // A guest has no session-based My Tickets page — send them to the
  // email-lookup one instead.
  const myTicketsPath = isAuthenticated ? '/tickets' : '/track-tickets'
  // Paystack sends both `reference` and `trxref` (same value) depending on
  // integration path — accept either.
  const reference = searchParams.get('reference') ?? searchParams.get('trxref') ?? undefined

  const { data: orderResponse, isLoading, isError } = useOrderStatus(reference)
  const order = orderResponse?.data
  const status = order?.status
  // Comes straight from the order itself (getOrderByReference populates
  // it once status is 'paid') rather than cross-referencing my-tickets —
  // that endpoint requires a session, which a guest checkout doesn't have.
  const eventTickets = order?.tickets ?? []

  const [hasGivenUp, setHasGivenUp] = useState(false)
  useEffect(() => {
    if (status !== 'pending') return
    const timer = setTimeout(() => setHasGivenUp(true), POLL_GIVE_UP_MS)
    return () => clearTimeout(timer)
  }, [status, reference])

  useEffect(() => {
    if (status === 'paid' && order && eventTickets.length > 0) {
      const successState: CheckoutSuccessState = {
        eventTitle: order.event.title,
        orderCode: order.paystackReference,
        totalPaid: formatNaira(order.total),
        buyerEmail: eventTickets[0]?.attendeeEmail ?? '',
        isGuest: !isAuthenticated,
        tickets: eventTickets.map(mapTicketToCard),
      }
      navigate('/checkout/success', { state: successState, replace: true })
    }
  }, [status, order, eventTickets, navigate, isAuthenticated])

  if (!reference) {
    return <Navigate to="/explore" replace />
  }

  if (isError) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center sm:px-6">
        <XCircle className="size-10 text-destructive" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">Couldn't find that order</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          If money left your account, it hasn't been lost — check{' '}
          <Link to={myTicketsPath} className="font-medium text-brand-green">
            My tickets
          </Link>{' '}
          in a minute, or contact support with reference <span className="font-mono">{reference}</span>.
        </p>
      </div>
    )
  }

  if (status === 'failed') {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center sm:px-6">
        <XCircle className="size-10 text-destructive" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">Payment didn't go through</h1>
        <p className="mt-2 text-sm text-muted-foreground">Nothing was charged. You can try again from the event page.</p>
        {order && (
          <Link to={`/events/${order.event.slug}`} className="mt-6 inline-block">
            <ActionBtn text="Back to event" classname="bg-brand-green text-white hover:bg-brand-green/90" />
          </Link>
        )}
      </div>
    )
  }

  // Covers isLoading, 'pending' status (still waiting on confirmation), and
  // the brief window between status flipping to 'paid' and the effect above
  // having enough ticket data to redirect.
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center sm:px-6">
      <Loader2 className={cn('size-10 text-brand-green', !hasGivenUp && 'animate-spin')} />
      <h1 className="mt-4 text-2xl font-bold text-foreground">
        {hasGivenUp ? "Still confirming — this is taking longer than usual" : 'Confirming your payment…'}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {hasGivenUp
          ? "If you completed payment, it'll show up as soon as it's confirmed — no need to pay again."
          : "This usually takes a few seconds. Don't close this page."}
      </p>
      {!isLoading && (
        <p className="mt-6 text-xs text-muted-foreground">
          Check{' '}
          <Link to={myTicketsPath} className="font-medium text-brand-green">
            My tickets
          </Link>{' '}
          — it'll show up there as soon as it's confirmed
          {hasGivenUp && ', or contact support with reference '}
          {hasGivenUp && <span className="font-mono">{reference}</span>}.
        </p>
      )}
    </div>
  )
}
