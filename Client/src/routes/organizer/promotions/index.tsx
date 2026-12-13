import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useMyEvents } from '@/features/organizer-events/use-organizer-events'
import { usePromotionPackages, useMyPromotions } from '@/features/organizer-promotions/use-organizer-promotions'
import { AccountBanner } from '@/components/organizer/account-banner'
import { BoostEventCard } from './sections/boost-event-card'
import { WherePromotionsAppearCard } from './sections/where-promotions-appear-card'
import { PromotionsHistoryTable } from './sections/promotions-history-table'

export default function OrganizerPromotions() {
  const { user } = useCurrentUser()
  const { data: eventsPage, isLoading: eventsLoading } = useMyEvents()
  const { data: packages, isLoading: packagesLoading } = usePromotionPackages()
  const { data: promotions, isLoading: promotionsLoading } = useMyPromotions()
  const [bannerDismissed, setBannerDismissed] = useState(false)
  // Deep-linked from an event's own page ("Promote event" button there
  // sends /organizer/promotions?event=<id>) so the picker below opens
  // with that event already selected instead of making the organizer
  // find it again in the dropdown.
  const [searchParams] = useSearchParams()
  const preselectedEventId = searchParams.get('event') ?? undefined

  // Only a published, admin-approved event can be promoted — see
  // requestPromotion on the server, which rejects anything else.
  const eligibleEvents = eventsPage?.events.filter(event => event.status === 'approved')
  const isLoading = eventsLoading || packagesLoading

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      {!bannerDismissed && user?.organizerProfile && (
        <AccountBanner profile={user.organizerProfile} onDismiss={() => setBannerDismissed(true)} />
      )}

      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Grow</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Promotions</h1>
      <p className="mt-1 text-sm text-muted-foreground">Promote an event for a featured spot and more reach.</p>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
            <BoostEventCard eligibleEvents={eligibleEvents} packages={packages} initialEventId={preselectedEventId} />
            <WherePromotionsAppearCard />
          </div>

          <h2 className="mt-8 text-base font-semibold text-foreground">Your Promotion</h2>
          {promotionsLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <PromotionsHistoryTable promotions={promotions ?? []} />
          )}
        </>
      )}
    </div>
  )
}
