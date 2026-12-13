import { Badge } from '@/components/ui/badge'
import type { MyPromotion, PromotionStatus } from '@/features/organizer-promotions/api'

const nairaFormatter = new Intl.NumberFormat('en-NG')
const dateFormatter = new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short' })

const STATUS_BADGE_STYLES: Record<PromotionStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-brand-mint text-brand-green',
  rejected: 'bg-destructive/10 text-destructive',
  expired: 'bg-muted text-muted-foreground',
}

function formatDateRange(promotion: MyPromotion) {
  if (!promotion.startsAt || !promotion.endsAt) return '—'
  return `${dateFormatter.format(new Date(promotion.startsAt))} – ${dateFormatter.format(new Date(promotion.endsAt))}`
}

export function PromotionsHistoryTable({ promotions }: { promotions: MyPromotion[] }) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground uppercase">
            <th className="px-4 py-3 font-medium">Event</th>
            <th className="px-4 py-3 font-medium">Package</th>
            <th className="px-4 py-3 font-medium">Placement</th>
            <th className="px-4 py-3 font-medium">Dates</th>
            <th className="px-4 py-3 font-medium">Spend</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {promotions.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-sm text-muted-foreground">
                You haven't promoted an event yet.
              </td>
            </tr>
          ) : (
            promotions.map(promotion => (
              <tr key={promotion.eventId}>
                <td className="px-4 py-3 font-medium text-foreground">
                  <div className="flex items-center gap-3">
                    <span className="size-8 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {promotion.eventCoverImage && <img src={promotion.eventCoverImage} alt="" className="size-full object-cover" />}
                    </span>
                    {promotion.eventTitle}
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{promotion.packageLabel}</td>
                <td className="px-4 py-3 text-muted-foreground">{promotion.placementLabel ?? '—'}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDateRange(promotion)}</td>
                <td className="px-4 py-3 font-space text-foreground">
                  {promotion.priceNaira ? `₦${nairaFormatter.format(promotion.priceNaira)}` : '—'}
                </td>
                <td className="px-4 py-3">
                  <Badge className={STATUS_BADGE_STYLES[promotion.status]}>{promotion.statusLabel}</Badge>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      </div>
    </div>
  )
}
