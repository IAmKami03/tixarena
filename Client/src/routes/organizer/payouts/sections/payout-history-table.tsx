import { Badge } from '@/components/ui/badge'
import type { PayoutHistoryEntry } from '@/features/organizer-payouts/api'

const nairaFormatter = new Intl.NumberFormat('en-NG')
const dateFormatter = new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })

export function PayoutHistoryTable({ payouts }: { payouts: PayoutHistoryEntry[] }) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground uppercase">
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Amount</th>
            <th className="px-4 py-3 font-medium">To</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {payouts.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-6 text-center text-sm text-muted-foreground">
                No payouts sent yet.
              </td>
            </tr>
          ) : (
            payouts.map(payout => (
              <tr key={payout.date}>
                <td className="px-4 py-3 text-muted-foreground">{dateFormatter.format(new Date(payout.date))}</td>
                <td className="px-4 py-3 font-space font-medium text-foreground">₦{nairaFormatter.format(payout.amount)}</td>
                <td className="px-4 py-3 text-muted-foreground">{payout.bankLabel ?? '—'}</td>
                <td className="px-4 py-3">
                  <Badge className="bg-brand-mint text-brand-green">Paid</Badge>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
