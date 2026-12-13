import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'react-toastify'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RejectReasonDialog } from '@/components/admin/reject-reason-dialog'
import { useAdminEvent, useApproveEvent, useRejectEvent } from '@/features/admin-approvals/use-admin-approvals'

const dateFormatter = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
const timeFormatter = new Intl.DateTimeFormat('en-NG', { hour: 'numeric', minute: '2-digit' })
const nairaFormatter = new Intl.NumberFormat('en-NG')

function refundPolicyLabel(policy?: { type: 'no-refunds' | 'refund-until-days-before'; daysBefore?: number }) {
  if (!policy || policy.type === 'no-refunds') return 'No refunds'
  return `Refunds until ${policy.daysBefore ?? 3} days before`
}

export default function AdminEventReview() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: event, isLoading } = useAdminEvent(id)
  const approveEvent = useApproveEvent()
  const rejectEvent = useRejectEvent()
  const [isRejecting, setIsRejecting] = useState(false)

  const handleApprove = () => {
    if (!event) return
    approveEvent.mutate(event._id, {
      onSuccess: () => {
        toast.success(`${event.title || 'Event'} approved`)
        navigate('/admin/approvals')
      },
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleReject = (reason: string) => {
    if (!event) return
    rejectEvent.mutate(
      { id: event._id, reason },
      {
        onSuccess: () => {
          toast.success(`${event.title || 'Event'} rejected`)
          navigate('/admin/approvals')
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

  if (!event) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Event not found.</p>
  }

  const isPending = event.status === 'pending_approval'
  const organizerName = event.organizer.organizerProfile?.businessName || event.organizer.fullname

  return (
    <div className="mx-auto max-w-4xl pb-20">
      <Link to="/admin/approvals" className="flex items-center gap-1 text-xs font-medium text-brand-green">
        <ArrowLeft className="size-3.5" />
        Back to Approvals
      </Link>

      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-bold text-foreground">{event.title || 'Untitled event'}</h1>
        <Badge className={isPending ? 'bg-amber-100 text-amber-700' : 'bg-muted text-muted-foreground'}>
          {isPending ? 'PENDING REVIEW' : event.status.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{event.organizer.email}</p>

      {event.coverImage && (
        <div className="relative mt-4 h-64 overflow-hidden rounded-xl">
          <img src={event.coverImage} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16 text-white">
            {event.category && <p className="text-xs font-medium tracking-wide text-amber-400 uppercase">{event.category.name}</p>}
            <p className="text-xl font-bold">{event.title}</p>
            <p className="mt-0.5 text-sm text-white/80">
              {event.startDate && dateFormatter.format(new Date(event.startDate))}
              {event.startDate && ` - ${timeFormatter.format(new Date(event.startDate))}`}
              {event.venue && ` - ${event.venue.name}, ${event.venue.city}`}
              {event.isOnline && ' - Online'}
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground">About this event</p>
            <p className="mt-2 text-sm text-muted-foreground">{event.description || 'No description provided.'}</p>

            {event.ticketTypes.length > 0 && (
              <table className="mt-4 w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    <th className="py-2">Type</th>
                    <th className="py-2">Price</th>
                    <th className="py-2">Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {event.ticketTypes.map(tt => (
                    <tr key={tt._id} className="border-b border-border last:border-0">
                      <td className="py-2 text-foreground">{tt.name}</td>
                      <td className="py-2 font-medium text-foreground">{tt.price === 0 ? 'Free' : nairaFormatter.format(tt.price)}</td>
                      <td className="py-2 text-foreground">{tt.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground">Organizer</p>
            <div className="mt-3 flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-brand-mint text-xs font-semibold text-brand-green">
                {organizerName.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">{organizerName}</p>
                <p className="text-xs text-muted-foreground">
                  {event.organizer.organizerProfile?.approvalStatus === 'approved' ? 'Verified' : 'Unverified'}
                </p>
              </div>
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-3 w-full" render={<Link to={`/admin/approvals/organizers/${event.organizer._id}`} />}>
              View organizer →
            </Button>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground">Details</p>
            <div className="mt-3 flex flex-col gap-2.5 text-sm">
              <DetailRow
                label="Date"
                value={event.startDate ? `${dateFormatter.format(new Date(event.startDate))} - ${timeFormatter.format(new Date(event.startDate))}` : '—'}
              />
              <DetailRow label="Venue" value={event.isOnline ? `Online${event.venue ? '' : ''}` : event.venue ? `${event.venue.name}, ${event.venue.city}` : '—'} />
              <DetailRow label="Capacity" value={event.capacity ? String(event.capacity) : 'Unlimited'} />
              <DetailRow label="Age policy" value={event.agePolicy || '—'} />
              <DetailRow label="Refund policy" value={refundPolicyLabel(event.refundPolicy)} />
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background px-6 py-4 md:pl-72">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <p className="text-xs text-muted-foreground">Review the details before you decide</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setIsRejecting(true)}>
              Reject
            </Button>
            <Button type="button" className="bg-brand-green text-white hover:bg-brand-green/90" loading={approveEvent.isPending} onClick={handleApprove}>
              ✓ Approve event
            </Button>
          </div>
        </div>
      </div>

      <RejectReasonDialog
        open={isRejecting}
        onOpenChange={setIsRejecting}
        onConfirm={handleReject}
        isPending={rejectEvent.isPending}
        title={`Reject "${event.title || 'this event'}"?`}
      />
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
