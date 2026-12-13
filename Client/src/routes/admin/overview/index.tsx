import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useAdminOverview } from '@/features/admin-overview/use-admin-overview'
import type { AdminRevenuePeriod } from '@/features/admin-overview/api'
import { NeedsActionRow } from './sections/needs-action-row'
import { StatsGrid } from './sections/stats-grid'
import { PlatformRevenueChart } from './sections/platform-revenue-chart'
import { TrustSafetyCard } from './sections/trust-safety-card'
import { RecentActivityCard } from './sections/recent-activity-card'
import { TopOrganizersCard } from './sections/top-organizers-card'

export default function AdminOverview() {
  const [period, setPeriod] = useState<AdminRevenuePeriod>('30d')
  const { data, isLoading, isError } = useAdminOverview(period)

  const totalNeedsAction = data
    ? data.needsAction.pendingEventsCount +
      data.needsAction.organizersToVerifyCount +
      data.needsAction.promotionsPendingCount +
      data.needsAction.pendingRefundsCount +
      (data.needsAction.refundsToInvestigateCount ?? 0)
    : 0

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Control Room</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Overview</h1>

      {isError && <p className="mt-8 text-sm text-destructive">Couldn't load the platform overview. Try refreshing.</p>}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : data ? (
        <>
          <div className="mt-4">
            <NeedsActionRow data={data.needsAction} totalCount={totalNeedsAction} />
          </div>

          <StatsGrid data={data.stats} />

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <PlatformRevenueChart
                data={data.revenueSeries}
                period={period}
                onPeriodChange={setPeriod}
                revenue={data.stats.platformRevenue}
                changePct={data.stats.platformRevenueChangePct}
              />
            </div>
            <TrustSafetyCard data={data.trustAndSafety} />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <RecentActivityCard activity={data.recentActivity} />
            <TopOrganizersCard organizers={data.topOrganizers} />
          </div>
        </>
      ) : null}
    </div>
  )
}
