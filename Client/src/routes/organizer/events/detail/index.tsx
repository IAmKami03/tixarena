import { useNavigate, useParams, Link } from 'react-router'
import { useState } from 'react'
import { toast } from 'react-toastify'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useDeleteEvent, useEventDashboard } from '@/features/organizer-events/use-organizer-events'
import { deriveEventDisplayStatus, STATUS_LABEL, type EventDisplayStatus } from '@/features/organizer-events/status'
import { ImagePlaceholder } from '@/components/image-placeholder'
import { CancelEventDialog } from '@/components/organizer/cancel-event-dialog'
import { PostponeEventDialog } from '@/components/organizer/postpone-event-dialog'

const dateFormatter = new Intl.DateTimeFormat('en-NG', { weekday: 'long', day: 'numeric', month: 'short' })
const numberFormatter = new Intl.NumberFormat('en-NG')
const nairaFormatter = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 })

const STATUS_BADGE_STYLES: Record<EventDisplayStatus, string> = {
  live: 'bg-brand-mint text-brand-green',
  sold_out: 'bg-foreground text-background',
  draft: 'bg-muted text-muted-foreground',
  past: 'bg-muted text-muted-foreground',
  pending_approval: 'bg-amber-100 text-amber-700',
  rejected: 'bg-destructive/10 text-destructive',
  cancelled: 'bg-destructive/10 text-destructive',
  postponed: 'bg-amber-100 text-amber-700',
}

const ATTENDEE_STATUS_STYLES: Record<string, string> = {
  checked_in: 'bg-brand-mint text-brand-green',
  valid: 'bg-muted text-muted-foreground',
  cancelled: 'bg-destructive/10 text-destructive',
  refunded: 'bg-destructive/10 text-destructive',
}

const ATTENDEE_STATUS_LABEL: Record<string, string> = {
  checked_in: 'In',
  valid: 'Going',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

export default function OrganizerEventDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data, isLoading } = useEventDashboard(id)
  const deleteEvent = useDeleteEvent()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [postponeOpen, setPostponeOpen] = useState(false)

  if (isLoading || !data) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const { event } = data
  const displayStatus = deriveEventDisplayStatus({
    status: event.status,
    startDate: event.startDate,
    endDate: undefined,
    capacity: data.capacity ?? undefined,
    ticketsSoldCount: data.ticketsSoldCount,
    reservationsCount: data.reservationsCount,
    type: event.type,
  })

  const locationLabel = event.isOnline ? 'Online event' : (event.venue ? `${event.venue.name}` : '—')
  const soldCount = event.type === 'free' ? data.reservationsCount : data.ticketsSoldCount

  const handleDelete = () => {
    if (!window.confirm(`Delete "${event.title ?? 'this event'}"? This can't be undone.`)) return
    deleteEvent.mutate(event._id, {
      onSuccess: () => navigate('/organizer/events'),
      onError: (err: Error) => toast.error(err.message),
    })
  }

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <Link to="/organizer/events" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" />
        Events
      </Link>

      <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{event.title || 'Untitled event'}</h1>
          <div className="mt-2 flex items-center gap-2">
            <Badge className={STATUS_BADGE_STYLES[displayStatus]}>{STATUS_LABEL[displayStatus]}</Badge>
            <Badge className={event.type === 'free' ? 'bg-brand-mint text-brand-green' : 'bg-muted text-foreground'}>
              {event.type === 'free' ? 'Free' : 'Paid'}
            </Badge>
            {event.category && <span className="text-sm text-muted-foreground">{event.category}</span>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link to={`/events/${event.slug}`} target="_blank">
            <Button type="button" variant="outline">
              Preview
            </Button>
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/events/${event.slug}`)
              toast.success('Link copied')
            }}
          >
            Share
          </Button>
          <Button type="button" onClick={() => navigate(`/organizer/event/${event._id}/type`)} className="bg-brand-green text-white hover:bg-brand-green/90">
            Edit event
          </Button>
        </div>
      </div>

      <div className="relative mt-6 h-48 overflow-hidden rounded-2xl bg-muted">
        {event.coverImage ? (
          <img src={event.coverImage} alt="" className="size-full object-cover" />
        ) : (
          <ImagePlaceholder className="size-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-6 bottom-4 text-white">
          {event.category && <p className="text-xs font-semibold tracking-wide text-amber-400 uppercase">{event.category}</p>}
          <p className="mt-1 text-sm font-medium">
            {event.startDate ? dateFormatter.format(new Date(event.startDate)) : 'Date TBD'} · {locationLabel}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Tickets sold" value={data.capacity ? `${numberFormatter.format(soldCount)} / ${numberFormatter.format(data.capacity)}` : numberFormatter.format(soldCount)} />
        <StatCard label="Revenue" value={event.type === 'paid' ? `₦${nairaFormatter.format(data.revenueTotal)}` : '—'} />
        <StatCard label="Remaining" value={data.capacityRemaining !== null ? numberFormatter.format(data.capacityRemaining) : 'Unlimited'} />
        <StatCard label="Checked in" value={numberFormatter.format(data.checkedInCount)} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">Ticket types</p>
            <button
              type="button"
              onClick={() => navigate(`/organizer/event/${event._id}/tickets`)}
              className="text-xs font-medium text-brand-green"
            >
              Edit
            </button>
          </div>

          {event.type === 'free' ? (
            <table className="mt-3 w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground uppercase">
                  <th className="py-2 font-medium">Type</th>
                  <th className="py-2 font-medium">Price</th>
                  <th className="py-2 font-medium">Sold</th>
                  <th className="py-2 font-medium">Left</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-border">
                  <td className="py-2 font-medium text-foreground">General admission (RSVP)</td>
                  <td className="py-2 font-space font-semibold text-foreground">Free</td>
                  <td className="py-2 font-space text-foreground">{numberFormatter.format(data.reservationsCount)}</td>
                  <td className="py-2 font-space text-foreground">{data.capacityRemaining !== null ? numberFormatter.format(data.capacityRemaining) : '—'}</td>
                </tr>
              </tbody>
            </table>
          ) : data.ticketTypes.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No ticket types yet.</p>
          ) : (
            <table className="mt-3 w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground uppercase">
                  <th className="py-2 font-medium">Type</th>
                  <th className="py-2 font-medium">Price</th>
                  <th className="py-2 font-medium">Sold</th>
                  <th className="py-2 font-medium">Left</th>
                </tr>
              </thead>
              <tbody>
                {data.ticketTypes.map(tt => (
                  <tr key={tt._id} className="border-t border-border">
                    <td className="py-2 font-medium text-foreground uppercase">{tt.name}</td>
                    <td className="py-2 font-space font-semibold text-foreground">₦{numberFormatter.format(tt.price)}</td>
                    <td className="py-2 font-space text-foreground">{numberFormatter.format(tt.quantitySold)}</td>
                    <td className="py-2 font-space text-foreground">{numberFormatter.format(tt.quantityRemaining)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">Recent Attendees</p>
            <button
              type="button"
              onClick={() => navigate(`/organizer/attendees?event=${event._id}`)}
              className="text-xs font-medium text-brand-green"
            >
              View all
            </button>
          </div>
          {data.recentAttendees.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No attendees yet.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {data.recentAttendees.map(attendee => (
                <li key={attendee._id} className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-mint text-xs font-semibold text-brand-green">
                    {attendee.attendeeName
                      .split(' ')
                      .slice(0, 2)
                      .map(p => p[0]?.toUpperCase())
                      .join('')}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{attendee.attendeeName}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {attendee.ticketTypeName} · {attendee.code}
                    </span>
                  </span>
                  <Badge className={ATTENDEE_STATUS_STYLES[attendee.status] ?? 'bg-muted text-muted-foreground'}>
                    {ATTENDEE_STATUS_LABEL[attendee.status] ?? attendee.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <p className="text-sm font-semibold text-foreground">Promotions</p>
          {event.isPromoted ? (
            <p className="mt-2 text-sm text-muted-foreground">This event is currently promoted{event.promotionStatus ? ` (${event.promotionStatus})` : ''}.</p>
          ) : (
            <>
              <p className="mt-2 text-sm text-muted-foreground">
                This event is not promoted yet. Boost it for a featured spot on homepage and explore.
              </p>
              <Button type="button" className="mt-3 bg-brand-green text-white hover:bg-brand-green/90" onClick={() => navigate(`/organizer/promotions?event=${event._id}`)}>
                Promote event
              </Button>
            </>
          )}
        </Card>

        <Card className="p-5">
          <p className="text-sm font-semibold text-foreground">Quick actions</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => navigate(`/organizer/check-in?event=${event._id}`)}>
              Check in
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => navigate(`/organizer/attendees?event=${event._id}`)}>
              Attendees
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => navigate(`/organizer/event/${event._id}/type`)}>
              Edit
            </Button>
            {event.status === 'approved' && (
              <Button type="button" variant="outline" size="sm" onClick={() => setPostponeOpen(true)}>
                Postpone
              </Button>
            )}
            {(event.status === 'approved' || event.status === 'postponed') && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCancelOpen(true)}
                className="border-destructive text-destructive hover:bg-destructive/10"
              >
                Cancel event
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={handleDelete} className="border-destructive text-destructive hover:bg-destructive/10">
              Delete
            </Button>
          </div>
        </Card>
      </div>

      {cancelOpen && <CancelEventDialog event={event} open onOpenChange={setCancelOpen} />}
      {postponeOpen && <PostponeEventDialog event={event} open onOpenChange={setPostponeOpen} />}
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-2 font-space text-xl font-bold text-foreground">{value}</p>
    </Card>
  )
}
