import { Link } from 'react-router'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useOrganizerOverview } from '@/features/organizer-overview/use-organizer-overview'
import type { RevenuePeriod } from '@/features/organizer-overview/api'
import { AccountBanner } from '@/components/organizer/account-banner'
import { StatsGrid } from './sections/stats-grid'
import { RecentEventsTable } from './sections/recent-events-table'
import { RevenueChart } from './sections/revenue-chart'
import { TicketsByTypeChart } from './sections/tickets-by-type-chart'

export default function OrganizerOverview() {
  const { user } = useCurrentUser()
  const [period, setPeriod] = useState<RevenuePeriod>('30d')
  const { data, isLoading, isError } = useOrganizerOverview(period)
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const orgName = user?.organizerProfile?.businessName || user?.fullname || ''
  const profile = user?.organizerProfile

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      {!bannerDismissed && profile && <AccountBanner profile={profile} onDismiss={() => setBannerDismissed(true)} />}

      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Dashboard</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Welcome back, {orgName} 👋</h1>
      <p className="mt-1 text-sm text-muted-foreground">Here's how your events are performing.</p>

      {isError && <p className="mt-8 text-sm text-destructive">Couldn't load your overview. Try refreshing.</p>}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : data ? (
        <>
          <StatsGrid data={data} />

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RevenueChart data={data.revenueSeries} period={period} onPeriodChange={setPeriod} revenue={data.revenue} changePct={data.revenueChangePct} />
            </div>
            <TicketsByTypeChart data={data.ticketsByType} total={data.ticketsSold} />
          </div>

          <div className="mt-8 flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Recent events</h2>
            <Link to="/organizer/events" className="text-sm font-medium text-brand-green">
              View all →
            </Link>
          </div>

          {data.recentEvents.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              You don't have any events yet.{' '}
              <Link to="/organizer/events/create" className="font-medium text-brand-green">
                Create your first one
              </Link>
              .
            </p>
          ) : (
            <RecentEventsTable events={data.recentEvents} />
          )}
        </>
      ) : null}
    </div>
  )
}
