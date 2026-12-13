import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'react-toastify'
import { ArrowLeft, Flag, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAdminEventFlag, useDismissEventFlag } from '@/features/admin-reports/use-admin-reports'
import { useRemoveEvent } from '@/features/admin-events/use-admin-events'
import { useAdminPermissions } from '@/features/admin-settings/use-admin-permissions'

const dateFormatter = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
const timeAgoFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function timeAgo(iso: string) {
  const hours = Math.round((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60))
  if (hours < 1) return 'Just now'
  if (hours < 24) return timeAgoFormatter.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return days === 1 ? 'Yesterday' : timeAgoFormatter.format(-days, 'day')
}

export default function AdminEventFlagDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { canManageMoney } = useAdminPermissions()
  const { data, isLoading } = useAdminEventFlag(id)
  const dismissFlag = useDismissEventFlag()
  const removeEvent = useRemoveEvent()

  const handleDismiss = () => {
    if (!id) return
    dismissFlag.mutate(id, {
      onSuccess: () => {
        toast.success('Flag dismissed')
        navigate('/admin/reports')
      },
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleRemove = () => {
    if (!id) return
    removeEvent.mutate(
      { id, reason: data?.reports[0]?.reason || 'Removed following user reports' },
      {
        onSuccess: () => {
          toast.success('Event removed')
          navigate('/admin/reports')
        },
        onError: (error: Error) => toast.error(error.message),
      }
    )
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!data) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Flag not found — it may have already been resolved.</p>
  }

  const { event, reports } = data

  return (
    <div className="mx-auto max-w-3xl pb-20">
      <Link to="/admin/reports" className="flex items-center gap-1 text-xs font-medium text-brand-green">
        <ArrowLeft className="size-3.5" />
        Back to reports
      </Link>

      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-bold text-foreground">{event.title || 'Untitled event'}</h1>
        <Badge className="bg-destructive/10 text-destructive">{reports.length} REPORTS</Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Event. {reports[0]?.reason}</p>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground">What people reported ({reports.length})</p>
          <div className="mt-3 flex flex-col divide-y divide-border">
            {reports.map(report => (
              <div key={report._id} className="flex items-start gap-2.5 py-3 first:pt-0 last:pb-0">
                <Flag className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                <div className="min-w-0">
                  <p className="text-sm text-foreground">{report.reason}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {report.reporterName} · {timeAgo(report.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground">Reported event</p>
          <div className="mt-3 flex flex-col gap-2.5 text-sm">
            <DetailRow label="Event" value={event.title || 'Untitled event'} />
            <DetailRow label="Organizer" value={event.organizerName} />
            <DetailRow label="Category" value={event.categoryName || '—'} />
            <DetailRow label="When" value={event.startDate ? dateFormatter.format(new Date(event.startDate)) : '—'} />
            <DetailRow label="Venue" value={event.isOnline ? 'Online' : event.venue ? `${event.venue.name}, ${event.venue.city}` : '—'} />
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background px-6 py-4 md:pl-72">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <p className="text-xs text-muted-foreground">Review the reports before acting.</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" render={<Link to={`/admin/events/${event._id}`} />}>
              Open in Events
            </Button>
            <Button type="button" variant="outline" loading={dismissFlag.isPending} onClick={handleDismiss}>
              Dismiss flag
            </Button>
            {canManageMoney && (
              <Button type="button" variant="destructive" loading={removeEvent.isPending} onClick={handleRemove}>
                Remove event
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="max-w-[65%] text-right font-medium text-foreground">{value}</span>
    </div>
  )
}
