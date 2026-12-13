import { toast } from 'react-toastify'
import { AlertTriangle, Info, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAdminAwaitingPayouts, useAdminPayoutHistory, useAdminPayoutsOverview, useReleasePayout } from '@/features/admin-payouts/use-admin-payouts'
import { useAdminPermissions } from '@/features/admin-settings/use-admin-permissions'
import { cn } from '@/lib/utils'

const nairaFormatter = new Intl.NumberFormat('en-NG')
const nairaCompact = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 })
const dateFormatter = new Intl.DateTimeFormat('en-NG', { month: 'short', day: 'numeric', year: 'numeric' })

const STATUS_STYLES: Record<string, string> = {
  ready: 'bg-amber-100 text-amber-700',
  processing: 'bg-brand-mint text-brand-green',
  held: 'bg-muted text-muted-foreground',
}

export default function AdminPayouts() {
  const { canManageMoney } = useAdminPermissions()
  const { data: overview, isLoading: isOverviewLoading } = useAdminPayoutsOverview()
  const { data: awaiting, isLoading: isAwaitingLoading } = useAdminAwaitingPayouts()
  const { data: history, isLoading: isHistoryLoading } = useAdminPayoutHistory()
  const releasePayout = useReleasePayout()

  const handleRelease = (organizerId: string, eventId: string, organizerName: string) => {
    releasePayout.mutate(
      { organizerId, eventId },
      {
        onSuccess: ({ data }) => toast.success(`Released ${data.released} payout${data.released === 1 ? '' : 's'} to ${organizerName}`),
        onError: (error: Error) => toast.error(error.message),
      }
    )
  }

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Platform</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Payouts</h1>
      <p className="mt-1 text-sm text-muted-foreground">Money held in escrow and payouts due to organizers, across the whole platform.</p>

      {isOverviewLoading || !overview ? (
        <div className="flex justify-center py-12">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Held in escrow" value={`₦${nairaCompact.format(overview.heldInEscrow)}`} hint={`Across ${overview.heldInEscrowEventsCount} events`} />
          <StatCard label="Ready to release" value={`₦${nairaCompact.format(overview.readyToRelease)}`} />
          <StatCard label="Paid out (all time)" value={`₦${nairaCompact.format(overview.paidOutAllTime)}`} hint="Since launch" />
          <StatCard label="Commission collected" value={`₦${nairaCompact.format(overview.commissionCollected)}`} hint="Platform earnings" />
        </div>
      )}

      <Card className="mt-4 flex items-start gap-2.5 p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-brand-green" />
        <p>
          <span className="font-medium text-foreground">How platform escrow works — </span>
          Ticket money is held in escrow from purchase and released to the organizer a few days after each event, minus the 5% commission.
          Releasing early here bypasses that wait for a specific organizer/event.
        </p>
      </Card>

      <Card className="mt-4 p-5">
        <p className="text-sm font-semibold text-foreground">Awaiting payouts</p>
        {isAwaitingLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : !awaiting || awaiting.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Nothing awaiting payout.</p>
        ) : (
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <th className="py-2">Organizer</th>
                <th className="py-2">Event</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Release date</th>
                <th className="py-2">Status</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {awaiting.map(row => (
                <tr key={`${row.organizerId}-${row.eventId}`} className="border-b border-border last:border-0">
                  <td className="py-2 text-foreground">{row.organizerName}</td>
                  <td className="py-2 text-muted-foreground">{row.eventTitle || 'Untitled event'}</td>
                  <td className="py-2 font-space font-medium text-foreground">₦{nairaFormatter.format(row.amount)}</td>
                  <td className="py-2 text-muted-foreground">{row.releaseDate ? dateFormatter.format(new Date(row.releaseDate)) : '—'}</td>
                  <td className="py-2">
                    <Badge className={cn(STATUS_STYLES[row.status])}>{row.status.toUpperCase()}</Badge>
                  </td>
                  <td className="py-2 text-right">
                    {row.status !== 'processing' && !row.hasPayoutRecipient && (
                      <span className="flex items-center justify-end gap-1 text-xs text-destructive" title="This organizer has no Paystack payout recipient on file — re-approve them from Approvals to fix this.">
                        <AlertTriangle className="size-3.5" />
                        No payout method
                      </span>
                    )}
                    {row.status !== 'processing' && row.hasPayoutRecipient && canManageMoney && (
                      <Button
                        type="button"
                        size="sm"
                        className="bg-brand-green text-white hover:bg-brand-green/90"
                        loading={releasePayout.isPending}
                        onClick={() => handleRelease(row.organizerId, row.eventId, row.organizerName)}
                      >
                        Release
                      </Button>
                    )}
                    {row.status !== 'processing' && row.hasPayoutRecipient && !canManageMoney && (
                      <span className="text-xs text-muted-foreground">Admin/Owner only</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card className="mt-4 p-5">
        <p className="text-sm font-semibold text-foreground">Payout history</p>
        {isHistoryLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : !history || history.payouts.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No payouts released yet.</p>
        ) : (
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <th className="py-2">Date</th>
                <th className="py-2">Organizer</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {history.payouts.map((payout, i) => (
                <tr key={i} className="border-b border-border last:border-0">
                  <td className="py-2 text-muted-foreground">{dateFormatter.format(new Date(payout.paidAt))}</td>
                  <td className="py-2 text-foreground">{payout.organizerName}</td>
                  <td className="py-2 font-space font-medium text-foreground">₦{nairaFormatter.format(payout.amount)}</td>
                  <td className="py-2">
                    <Badge className="bg-brand-mint text-brand-green">PAID</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 font-space text-2xl font-bold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  )
}
