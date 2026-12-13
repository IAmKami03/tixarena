import { Card } from '@/components/ui/card'
import type { AdminOverviewTopOrganizer } from '@/features/admin-overview/api'

const nairaCompact = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 })

/** Top 4 organizers by lifetime gross ticket sales — see getAdminOverview's topOrganizersAgg. */
export function TopOrganizersCard({ organizers }: { organizers: AdminOverviewTopOrganizer[] }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Top Organizers</p>
        {/* No /admin/organizers page yet — plain label instead of a dead link, same honesty as the "Soon" sidebar items. */}
        <span className="text-xs font-medium text-muted-foreground/50">View all</span>
      </div>

      {organizers.length === 0 ? (
        <p className="mt-6 text-center text-sm text-muted-foreground">No sales yet.</p>
      ) : (
        <div className="mt-4 flex flex-col gap-3.5">
          {organizers.map(org => (
            <div key={org.organizerId} className="flex items-center justify-between text-sm">
              <span className="truncate text-foreground">{org.businessName}</span>
              <span className="shrink-0 font-space font-medium text-foreground">₦{nairaCompact.format(org.grossSales)}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
