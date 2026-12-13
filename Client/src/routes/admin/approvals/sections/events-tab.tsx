import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'react-toastify'
import { Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RejectReasonDialog } from '@/components/admin/reject-reason-dialog'
import { useAdminPendingEvents, useApproveEvent, useRejectEvent } from '@/features/admin-approvals/use-admin-approvals'
import type { AdminPendingEvent } from '@/features/admin-approvals/api'
import { cn } from '@/lib/utils'

const timeAgoFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime()
  const hours = Math.round(diffMs / (1000 * 60 * 60))
  if (hours < 1) return 'Just now'
  if (hours < 24) return timeAgoFormatter.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return days === 1 ? 'Yesterday' : timeAgoFormatter.format(-days, 'day')
}

export function EventsTab() {
  const { data, isLoading } = useAdminPendingEvents()
  const approveEvent = useApproveEvent()
  const rejectEvent = useRejectEvent()
  const [rejectingEvent, setRejectingEvent] = useState<AdminPendingEvent | null>(null)

  const handleApprove = (event: AdminPendingEvent) => {
    approveEvent.mutate(event._id, {
      onSuccess: () => toast.success(`${event.title || 'Event'} approved`),
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleReject = (reason: string) => {
    if (!rejectingEvent) return
    rejectEvent.mutate(
      { id: rejectingEvent._id, reason },
      {
        onSuccess: () => {
          toast.success(`${rejectingEvent.title || 'Event'} rejected`)
          setRejectingEvent(null)
        },
        onError: (error: Error) => toast.error(error.message),
      }
    )
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!data || data.events.length === 0) {
    return <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">Nothing pending review.</p>
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <th className="px-4 py-3">Event</th>
            <th className="px-4 py-3">Organizer</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Submitted</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {data.events.map(event => (
            <tr key={event._id} className="border-b border-border last:border-0">
              <td className="px-4 py-3">
                <Link to={`/admin/approvals/events/${event._id}`} className="flex items-center gap-2.5 font-medium text-foreground hover:underline">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-mint text-[10px] font-semibold text-brand-green">
                    {(event.title || '??').slice(0, 2).toUpperCase()}
                  </span>
                  {event.title || 'Untitled event'}
                </Link>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{event.organizer.organizerProfile?.businessName || event.organizer.fullname}</td>
              <td className="px-4 py-3">
                <Badge variant="secondary" className={cn(event.type === 'paid' ? 'bg-brand-mint text-brand-green' : 'bg-muted text-foreground')}>
                  {event.type.toUpperCase()}
                </Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{timeAgo(event.createdAt)}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    className="bg-brand-green text-white hover:bg-brand-green/90"
                    disabled={approveEvent.isPending}
                    onClick={() => handleApprove(event)}
                  >
                    Approve
                  </Button>
                  <Button type="button" size="sm" variant="destructive" onClick={() => setRejectingEvent(event)}>
                    Reject
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <RejectReasonDialog
        open={Boolean(rejectingEvent)}
        onOpenChange={open => !open && setRejectingEvent(null)}
        onConfirm={handleReject}
        isPending={rejectEvent.isPending}
        title={`Reject "${rejectingEvent?.title || 'this event'}"?`}
      />
    </div>
  )
}
