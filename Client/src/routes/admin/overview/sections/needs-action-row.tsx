import { cn } from '@/lib/utils'
import type { AdminOverviewNeedsAction } from '@/features/admin-overview/api'

interface AlertCardDef {
  label: string
  count: number | null
  tone: 'amber' | 'red'
}

/**
 * The five "X pending / needs review" cards across the top of Overview.
 * None of them link anywhere yet — the Approvals/Refunds queue pages this
 * step's counts point to haven't been built (this step is Overview only,
 * per the plan) — so each card shows "Coming soon" rather than a dead
 * link, same honesty as the sidebar's "Soon" items. Swap that in for a
 * real <Link> once each destination page exists.
 */
export function NeedsActionRow({ data, totalCount }: { data: AdminOverviewNeedsAction; totalCount: number }) {
  const cards: AlertCardDef[] = [
    { label: 'Events pending review', count: data.pendingEventsCount, tone: 'amber' },
    { label: 'Organizers to verify', count: data.organizersToVerifyCount, tone: 'amber' },
    { label: 'Promotions pending', count: data.promotionsPendingCount, tone: 'amber' },
    { label: 'Refunds requests', count: data.pendingRefundsCount, tone: 'amber' },
    { label: 'Refunds requests', count: data.refundsToInvestigateCount, tone: 'red' },
  ]

  return (
    <div>
      <p className="text-sm text-muted-foreground">{totalCount} items need your attention across the platform.</p>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((card, i) => (
          <AlertCard key={`${card.label}-${i}`} {...card} />
        ))}
      </div>
    </div>
  )
}

function AlertCard({ label, count, tone }: AlertCardDef) {
  return (
    <div className={cn('rounded-xl border-t-2 border-border bg-card p-4', tone === 'amber' ? 'border-t-amber-400' : 'border-t-destructive')}>
      {count === null ? (
        <>
          <p className="text-2xl font-bold text-muted-foreground/40">—</p>
          <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          <p className="mt-2 text-xs font-medium text-muted-foreground/60">Not tracked yet</p>
        </>
      ) : (
        <>
          <p className="font-space text-2xl font-bold text-foreground">{count}</p>
          <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          <span className="mt-2 block text-xs font-medium text-muted-foreground/60">Coming soon</span>
        </>
      )}
    </div>
  )
}
