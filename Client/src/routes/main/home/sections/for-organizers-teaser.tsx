import { Link } from 'react-router'
import ActionBtn from '@/components/ui/action-btn'
import { Card } from '@/components/ui/card'

const DASHBOARD_STATS = [
  { label: 'Tickets sold', value: '1,240' },
  { label: 'Revenue', value: '\u20a612.4M' },
  { label: 'Checked in', value: '980' },
]

export function ForOrganizersTeaser() {
  return (
    <section className="bg-brand-mint">
      <div className="mx-auto grid max-w-6xl xl:max-w-[1320px] gap-10 px-5 py-16 sm:px-8 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— For organizers</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Selling tickets? Do it properly.
          </h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            Publish a polished event in minutes, sell with real payments, check guests in at the gate, and get
            paid — no screenshots, no chasing transfers.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/for-organizers">
              <ActionBtn text="Start creating events" classname="bg-brand-green text-white hover:bg-brand-green/90" />
            </Link>
            <Link to="/for-organizers">
              <ActionBtn text="See how it works" variant="outline" />
            </Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            5% per ticket sold · Free events are free · Payout a few days after the event
          </p>
        </div>

        <Card className="overflow-hidden py-0 shadow-xl">
          <div className="flex items-center gap-1.5 border-b border-border bg-muted/50 px-4 py-2.5">
            <span className="size-2 rounded-full bg-red-400" />
            <span className="size-2 rounded-full bg-amber-400" />
            <span className="size-2 rounded-full bg-emerald-400" />
            <span className="ml-3 truncate text-xs text-muted-foreground">eventra.com/dashboard</span>
          </div>
          <div className="p-5">
            <p className="text-sm font-medium text-foreground">Afrobeats Night Market — Sales</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {DASHBOARD_STATS.map(stat => (
                <div key={stat.label}>
                  <p className="text-lg font-semibold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}
