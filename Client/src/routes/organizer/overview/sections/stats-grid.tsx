import { Banknote, Clock, MapPin, Ticket, TrendingDown, TrendingUp } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { CountUp } from '@/components/motion/count-up'
import type { OrganizerOverview } from '@/features/organizer-overview/api'
import { cn } from '@/lib/utils'

const numberFormatter = new Intl.NumberFormat('en-NG')
const nairaFormatter = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 })

/** The 4 stat cards at the top of Overview: tickets sold, revenue, live events, payout due. */
export function StatsGrid({ data }: { data: OrganizerOverview }) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard icon={Ticket} label="Tickets sold" value={data.ticketsSold} format={n => numberFormatter.format(n)} changePct={data.ticketsSoldChangePct} />
      <StatCard
        icon={Banknote}
        label="Revenue"
        value={data.revenue}
        format={n => `₦${nairaFormatter.format(n)}`}
        changePct={data.revenueChangePct}
      />
      <StatCard icon={MapPin} label="Live events" value={data.liveEventsCount} />
      <StatCard
        icon={Clock}
        label="Payout due"
        value={data.payoutDue}
        format={n => `₦${nairaFormatter.format(n)}`}
        hint={data.nextPayoutInDays !== null ? `Next payout in ${data.nextPayoutInDays} days` : undefined}
      />
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  format,
  hint,
  changePct,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: number
  format?: (value: number) => string
  hint?: string
  changePct?: number | null
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
        <span className="flex size-7 items-center justify-center rounded-md bg-brand-mint text-brand-green">
          <Icon className="size-3.5" />
        </span>
      </div>
      <CountUp value={value} format={format} className="mt-2 block font-space text-2xl font-bold text-foreground" />
      {changePct !== undefined && changePct !== null ? (
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <span className={cn('flex items-center gap-0.5 font-medium', changePct >= 0 ? 'text-brand-green' : 'text-destructive')}>
            {changePct >= 0 ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
            {Math.abs(changePct)}%
          </span>
          vs last month
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
    </Card>
  )
}
