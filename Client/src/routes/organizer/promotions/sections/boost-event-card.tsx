import { useState } from 'react'
import { Check } from 'lucide-react'
import { toast } from 'react-toastify'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { ApiMyEvent } from '@/features/organizer-events/types'
import type { PromotionPackage } from '@/features/organizer-promotions/api'
import { useRequestPromotion } from '@/features/organizer-promotions/use-organizer-promotions'

const nairaFormatter = new Intl.NumberFormat('en-NG')

export function BoostEventCard({
  eligibleEvents,
  packages,
  initialEventId,
}: {
  eligibleEvents: ApiMyEvent[] | undefined
  packages: PromotionPackage[] | undefined
  initialEventId?: string
}) {
  const [eventId, setEventId] = useState<string | undefined>(initialEventId)
  const [packageId, setPackageId] = useState<string | undefined>()
  const requestPromotion = useRequestPromotion()

  const selectedPackage = packages?.find(pkg => pkg.id === packageId)

  const handlePromote = () => {
    if (!eventId || !packageId) return
    requestPromotion.mutate(
      { eventId, packageId },
      {
        onSuccess: ({ data }) => {
          window.location.href = data.authorizationUrl
        },
        onError: (err: Error) => toast.error(err.message),
      }
    )
  }

  return (
    <Card className="gap-4 p-5">
      <div>
        <p className="text-sm font-semibold text-foreground">Boost an event</p>
        <p className="text-xs text-muted-foreground">Promote an event for a featured spot and more reach.</p>
      </div>

      <div>
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Event to promote</p>
        <Select value={eventId} onValueChange={(value: unknown) => setEventId(value as string)}>
          <SelectTrigger className="mt-1.5 w-full">
            {/* Base UI's <Select.Value> renders the raw `value` (the event
                _id) unless told otherwise — resolve it to the matching
                event's title instead. */}
            <SelectValue placeholder={eligibleEvents?.length ? 'Choose an event' : 'No eligible events yet'}>
              {(id: string) => eligibleEvents?.find(e => e._id === id)?.title || 'Untitled event'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {eligibleEvents?.map(event => (
              <SelectItem key={event._id} value={event._id}>
                {event.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Choose a package</p>
        <div className="mt-1.5 flex flex-col gap-2.5">
          {packages?.map(pkg => (
            <button
              key={pkg.id}
              type="button"
              onClick={() => setPackageId(pkg.id)}
              className={cn(
                'flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors',
                packageId === pkg.id ? 'border-brand-green ring-1 ring-brand-green' : 'border-border hover:bg-muted/50'
              )}
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground">{pkg.label}</p>
                  {pkg.popular && <Badge className="bg-amber-100 text-amber-700">Popular</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {pkg.durationDays} Days · {pkg.description}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <p className="font-space text-sm font-semibold text-foreground">₦{nairaFormatter.format(pkg.priceNaira)}</p>
                {packageId === pkg.id && (
                  <span className="flex size-4 items-center justify-center rounded-full bg-brand-green text-white">
                    <Check className="size-3" />
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <Button
        disabled={!eventId || !packageId || requestPromotion.isPending}
        onClick={handlePromote}
        className="w-full bg-brand-green text-white hover:bg-brand-green/90"
      >
        {requestPromotion.isPending
          ? 'Starting checkout…'
          : selectedPackage
            ? `Promote for ₦${nairaFormatter.format(selectedPackage.priceNaira)}`
            : 'Choose a package'}
      </Button>
      <p className="-mt-2 text-center text-xs text-muted-foreground">
        Payment is via Paystack. Promotions go live once an admin approves.
      </p>
    </Card>
  )
}
