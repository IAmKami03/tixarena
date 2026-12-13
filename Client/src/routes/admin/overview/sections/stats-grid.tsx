import { Banknote, Lock, TrendingDown, TrendingUp, Wallet, Zap } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { CountUp } from '@/components/motion/count-up'
import type { AdminOverviewStats } from '@/features/admin-overview/api'
import { cn } from '@/lib/utils'

const nairaFormatter = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 })
const numberFormatter = new Intl.NumberFormat('en-NG')

/** The 4 stat cards at the top of Overview: gross sales, platform revenue, escrow, active events. */
export function StatsGrid({ data }: { data: AdminOverviewStats }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard icon={Banknote} label="Gross ticket sales" value={data.grossTicketSales} format={n => `₦${nairaFormatter.format(n)}`} />
      <StatCard
        icon={Zap}
        label="Platform revenue"
        value={data.platformRevenue}
        format={n => `₦${nairaFormatter.format(n)}`}
        changePct={data.platformRevenueChangePct}
        hint="Commissions + promotions"
      />
      <StatCard icon={Lock} label="Held in escrow" value={data.heldInEscrow} format={n => `₦${nairaFormatter.format(n)}`} />
      <StatCard
        icon={Wallet}
        label="Active events"
        value={data.activeEventsCount}
        format={n => numberFormatter.format(n)}
        hint={`${numberFormatter.format(data.activeOrganizersCount)} Organizers`}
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
  format: (value: number) => string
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
