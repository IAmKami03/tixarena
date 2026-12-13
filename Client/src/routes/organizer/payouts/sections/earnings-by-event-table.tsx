import { Badge } from '@/components/ui/badge'
import type { EarningByEvent, EarningStatus } from '@/features/organizer-payouts/api'

const nairaFormatter = new Intl.NumberFormat('en-NG')

const STATUS_LABEL: Record<EarningStatus, string> = {
  held: 'Held',
  ready: 'Ready',
  paid: 'Paid',
  free_no_payout: 'Free — no payout',
}

const STATUS_BADGE_STYLES: Record<EarningStatus, string> = {
  held: 'bg-muted text-muted-foreground',
  ready: 'bg-amber-100 text-amber-700',
  paid: 'bg-brand-mint text-brand-green',
  free_no_payout: 'bg-muted text-muted-foreground/70',
}

export function EarningsByEventTable({ events }: { events: EarningByEvent[] }) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground uppercase">
            <th className="px-4 py-3 font-medium">Event</th>
            <th className="px-4 py-3 font-medium">Gross sales</th>
            <th className="px-4 py-3 font-medium">Commission (5%)</th>
            <th className="px-4 py-3 font-medium">Your earnings</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {events.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-6 text-center text-sm text-muted-foreground">
                No sales yet.
              </td>
            </tr>
          ) : (
            events.map(event => (
              <tr key={event.eventId}>
                <td className="px-4 py-3 font-medium text-foreground">{event.eventTitle}</td>
                <td className="px-4 py-3 font-space text-foreground">
                  {event.status === 'free_no_payout' ? '—' : `₦${nairaFormatter.format(event.grossSales)}`}
                </td>
                <td className="px-4 py-3 font-space text-muted-foreground">
                  {event.status === 'free_no_payout' ? '—' : nairaFormatter.format(event.commission)}
                </td>
                <td className="px-4 py-3 font-space font-medium text-foreground">
                  {event.status === 'free_no_payout' ? '—' : `₦${nairaFormatter.format(event.earnings)}`}
                </td>
                <td className="px-4 py-3">
                  <Badge className={STATUS_BADGE_STYLES[event.status]}>{STATUS_LABEL[event.status]}</Badge>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
