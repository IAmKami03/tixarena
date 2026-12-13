import { useEffect } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { useMyPromotions } from '@/features/organizer-promotions/use-organizer-promotions'

/**
 * Where Paystack redirects after a promotion checkout (see the
 * `callbackUrl` requestPromotion sends). There's no per-payment "verify"
 * endpoint for promotions — payment confirmation happens async via
 * Paystack's webhook, which flips event.promotion.paidAt — so this polls
 * listMyPromotions and watches for that event's `paid` flag to flip true,
 * the same "wait for the webhook" pattern the ticket checkout callback
 * uses for orders.
 */
export default function PromotionsCallback() {
  const [searchParams] = useSearchParams()
  const reference = searchParams.get('reference') ?? searchParams.get('trxref') ?? undefined

  const { data: promotions, isLoading, isError, refetch } = useMyPromotions({ refetchInterval: 3000 })
  const promotion = promotions?.find(p => p.paystackReference === reference)

  useEffect(() => {
    if (promotion?.paid) refetch()
  }, [promotion?.paid, refetch])

  if (!reference) {
    return <Navigate to="/organizer/promotions" replace />
  }

  if (isError) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center sm:px-6">
        <XCircle className="size-10 text-destructive" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">Couldn't confirm that payment</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          If money left your account, it hasn't been lost — check the Promotions page in a minute, or contact
          support with reference <span className="font-mono">{reference}</span>.
        </p>
      </div>
    )
  }

  if (!isLoading && promotion?.paid) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center sm:px-6">
        <CheckCircle2 className="size-10 text-brand-green" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">Payment received</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {promotion.eventTitle} is queued for admin review — it'll go live once approved.
        </p>
        <Link to="/organizer/promotions" className="mt-6 inline-flex h-9 items-center rounded-lg bg-brand-green px-4 text-sm font-medium text-white">
          Back to Promotions
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center sm:px-6">
      <Loader2 className="size-10 animate-spin text-brand-green" />
      <h1 className="mt-4 text-2xl font-bold text-foreground">Confirming your payment…</h1>
      <p className="mt-2 text-sm text-muted-foreground">This usually takes a few seconds. Don't close this page.</p>
    </div>
  )
}
