import { Card } from '@/components/ui/card'
import type { AdminOverviewTrustAndSafety } from '@/features/admin-overview/api'
import { cn } from '@/lib/utils'

export function TrustSafetyCard({ data }: { data: AdminOverviewTrustAndSafety }) {
  const rows: { label: string; value: string; tone?: 'red' }[] = [
    {
      label: 'Flagged events',
      value: data.flaggedEventsCount === null ? 'Not tracked yet' : String(data.flaggedEventsCount),
      tone: data.flaggedEventsCount ? 'red' : undefined,
    },
    {
      label: 'Open payment disputes',
      value: data.openPaymentDisputesCount === null ? 'Not tracked yet' : String(data.openPaymentDisputesCount),
      tone: data.openPaymentDisputesCount ? 'red' : undefined,
    },
    { label: 'Refund rate (30d)', value: `${data.refundRate30d}%` },
    { label: 'New organizers today', value: String(data.newOrganizersToday) },
  ]

  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-foreground">Trust & Safety</p>
      <div className="mt-4 divide-y divide-border">
        {rows.map(row => (
          <div key={row.label} className="flex items-center justify-between py-2.5 text-sm">
            <span className="text-muted-foreground">{row.label}</span>
            <span className={cn('font-medium', row.tone === 'red' ? 'text-destructive' : 'text-foreground')}>{row.value}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
