import { History } from 'lucide-react'
import { Card } from '@/components/ui/card'
import type { AdminOverview } from '@/features/admin-overview/api'

/**
 * Real feed once there's somewhere to read it from — approvals/rejections
 * currently just mutate the Event/User/RefundRequest document directly,
 * with no audit-log entry written anywhere. `activity` will always be `[]`
 * until that exists; see getAdminOverview's doc comment on the server for
 * the reasoning, and the "recent activity" line in the Overview chat
 * thread for the proposed next step (a lightweight AuditLog collection
 * written to from each admin action controller).
 */
export function RecentActivityCard({ activity }: { activity: AdminOverview['recentActivity'] }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Recent activity</p>
        <span className="text-xs font-medium text-muted-foreground/50">Audit log</span>
      </div>

      {activity.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-2 py-6 text-center">
          <History className="size-5 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">Not tracked yet</p>
          <p className="max-w-[220px] text-xs text-muted-foreground/70">
            Admin actions (approvals, rejections, refunds) aren't logged anywhere yet — this will populate once that's built.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          {activity.map(item => (
            <div key={item._id} className="text-sm">
              <p className="text-foreground">{item.message}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.actor} · {new Date(item.createdAt).toLocaleString('en-NG')}
              </p>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
