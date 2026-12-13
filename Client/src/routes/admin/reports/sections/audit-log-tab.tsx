import { Loader2 } from 'lucide-react'
import { useAdminAuditLog } from '@/features/admin-reports/use-admin-reports'

const timeAgoFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function timeAgo(iso: string) {
  const hours = Math.round((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60))
  if (hours < 1) return 'Just now'
  if (hours < 24) return timeAgoFormatter.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return days === 1 ? 'Yesterday' : timeAgoFormatter.format(-days, 'day')
}

export function AuditLogTab() {
  const { data, isLoading } = useAdminAuditLog()

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!data || data.entries.length === 0) {
    return <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">No admin actions logged yet.</p>
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <th className="px-4 py-3">Action</th>
            <th className="px-4 py-3">Target</th>
            <th className="px-4 py-3">Admin</th>
            <th className="px-4 py-3">When</th>
          </tr>
        </thead>
        <tbody>
          {data.entries.map(entry => (
            <tr key={entry._id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 font-medium text-foreground">{entry.action}</td>
              <td className="px-4 py-3 text-muted-foreground">{entry.targetLabel}</td>
              <td className="px-4 py-3 text-muted-foreground">{entry.adminName}</td>
              <td className="px-4 py-3 text-muted-foreground">{timeAgo(entry.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
