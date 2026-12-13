import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useOrganizerOverview } from '@/features/organizer-overview/use-organizer-overview'
import { useOrganizerPayouts } from '@/features/organizer-payouts/use-organizer-payouts'
import { AccountBanner } from '@/components/organizer/account-banner'
import { SetupPayoutsBanner } from '@/components/organizer/setup-payouts-banner'
import { StatsGrid } from '@/routes/organizer/overview/sections/stats-grid'
import { HowPayoutsWork } from './sections/how-payouts-work'
import { EarningsByEventTable } from './sections/earnings-by-event-table'
import { PayoutHistoryTable } from './sections/payout-history-table'

export default function OrganizerPayouts() {
  const { user } = useCurrentUser()
  const { data: overview, isLoading: overviewLoading } = useOrganizerOverview()
  const { data: payouts, isLoading: payoutsLoading, isError } = useOrganizerPayouts()
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [payoutBannerDismissed, setPayoutBannerDismissed] = useState(false)

  const profile = user?.organizerProfile
  const isLoading = overviewLoading || payoutsLoading

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      {!bannerDismissed && profile && <AccountBanner profile={profile} onDismiss={() => setBannerDismissed(true)} />}
      {!payoutBannerDismissed && profile && !profile.isPayoutReady && (
        <SetupPayoutsBanner onDismiss={() => setPayoutBannerDismissed(true)} />
      )}

      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Money</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Payouts</h1>
      <p className="mt-1 text-sm text-muted-foreground">Track what you've earned and when it lands in your account.</p>

      {isError && <p className="mt-8 text-sm text-destructive">Couldn't load your payouts. Try refreshing.</p>}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {overview && <StatsGrid data={overview} />}

          <HowPayoutsWork />

          <h2 className="mt-8 text-base font-semibold text-foreground">Earning by event</h2>
          <EarningsByEventTable events={payouts?.earningsByEvent ?? []} />

          <h2 className="mt-8 text-base font-semibold text-foreground">Payout history</h2>
          <PayoutHistoryTable payouts={payouts?.payoutHistory ?? []} />
        </>
      )}
    </div>
  )
}
