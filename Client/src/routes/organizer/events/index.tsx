import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { Copy, Diamond, Edit3, Loader2, MoreHorizontal, Music2, PlayCircle, Plus, Search, Star, Trash2, Users, Ban, CalendarClock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { useDeleteEvent, useDuplicateEvent, useMyEvents } from '@/features/organizer-events/use-organizer-events'
import { deriveEventDisplayStatus, FILTER_TABS, STATUS_LABEL, type EventDisplayStatus } from '@/features/organizer-events/status'
import type { ApiMyEvent } from '@/features/organizer-events/types'
import { CancelEventDialog } from '@/components/organizer/cancel-event-dialog'
import { PostponeEventDialog } from '@/components/organizer/postpone-event-dialog'
import { cn } from '@/lib/utils'

const dateFormatter = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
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

export default function OrganizerEvents() {
  const { data, isLoading } = useMyEvents()
  const deleteEvent = useDeleteEvent()
  const duplicateEvent = useDuplicateEvent()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | EventDisplayStatus>('all')

  const events = data?.events ?? []

  const filtered = useMemo(() => {
    return events.filter(event => {
      const displayStatus = deriveEventDisplayStatus(event)
      if (filter !== 'all' && displayStatus !== filter) return false
      if (search.trim() && !(event.title ?? 'Untitled event').toLowerCase().includes(search.trim().toLowerCase())) return false
      return true
    })
  }, [events, filter, search])

  const handleDelete = (event: ApiMyEvent) => {
    if (!window.confirm(`Delete "${event.title ?? 'this draft'}"? This can't be undone.`)) return
    deleteEvent.mutate(event._id, {
      onError: (err: Error) => toast.error(err.message),
    })
  }

  const handleDuplicate = (event: ApiMyEvent) => {
    duplicateEvent.mutate(event._id, {
      onSuccess: ({ data: newEvent }) => {
        toast.success('Duplicated as a new draft')
        navigate(`/organizer/event/${newEvent._id}/basic`)
      },
      onError: (err: Error) => toast.error(err.message),
    })
  }

  const [cancelTarget, setCancelTarget] = useState<ApiMyEvent | null>(null)
  const [postponeTarget, setPostponeTarget] = useState<ApiMyEvent | null>(null)

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Manage</p>
      <div className="mt-1 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Events</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create, edit, and track every event, from draft to sold out.</p>
        </div>
        <Link
          to="/organizer/events/create"
          className="flex h-10 items-center gap-1.5 rounded-lg bg-brand-green px-4 text-sm font-medium text-white hover:bg-brand-green/90"
        >
          <Plus className="size-4" />
          Create Event
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search Events..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map(tab => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium',
                filter === tab.value ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-border py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-mint text-brand-green">
            <Diamond className="size-6" />
          </span>
          <p className="mt-4 text-lg font-semibold text-foreground">No Events here</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {events.length === 0 ? "You haven't created any events yet." : 'Nothing matches this filter yet.'}
          </p>
        </div>
      ) : (
        <>
          {/* Table from sm up — below that, a raw multi-column table just
              gets clipped/unreadable, so mobile gets its own stacked card
              layout instead (same data, same row menu, different shell). */}
          <div className="mt-4 hidden overflow-hidden rounded-xl border border-border sm:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Sold</th>
                  <th className="px-4 py-3 font-medium">Revenue</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(event => {
                  const displayStatus = deriveEventDisplayStatus(event)
                  const soldCount = event.type === 'free' ? event.reservationsCount : event.ticketsSoldCount
                  return (
                    <tr key={event._id}>
                      <td className="px-4 py-3">
                        <Link to={`/organizer/events/${event._id}`} className="flex items-center gap-3">
                          <span className="size-9 shrink-0 overflow-hidden rounded-lg bg-muted">
                            {event.coverImage && <img src={event.coverImage} alt="" className="size-full object-cover" />}
                          </span>
                          <span>
                            <span className="block font-medium text-foreground">{event.title || 'Untitled event'}</span>
                            {event.category && <span className="block text-xs text-muted-foreground">{event.category.name}</span>}
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {event.startDate ? dateFormatter.format(new Date(event.startDate)) : '--'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={event.type === 'free' ? 'bg-brand-mint text-brand-green' : 'bg-muted text-foreground'}>
                          {event.type === 'free' ? 'Free' : 'Paid'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-space font-medium text-foreground">
                        {event.capacity ? `${numberFormatter.format(soldCount)} / ${numberFormatter.format(event.capacity)}` : '--'}
                      </td>
                      <td className="px-4 py-3 font-space text-foreground">
                        {event.type === 'paid' && event.revenueTotal > 0 ? `₦${nairaFormatter.format(event.revenueTotal)}` : '--'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={STATUS_BADGE_STYLES[displayStatus]}>{STATUS_LABEL[displayStatus]}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <EventRowMenu
                          event={event}
                          onDelete={() => handleDelete(event)}
                          onDuplicate={() => handleDuplicate(event)}
                          onCancel={() => setCancelTarget(event)}
                          onPostpone={() => setPostponeTarget(event)}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:hidden">
            {filtered.map(event => {
              const displayStatus = deriveEventDisplayStatus(event)
              const soldCount = event.type === 'free' ? event.reservationsCount : event.ticketsSoldCount
              return (
                <div key={event._id} className="rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/organizer/events/${event._id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {event.coverImage && <img src={event.coverImage} alt="" className="size-full object-cover" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground">{event.title || 'Untitled event'}</span>
                        {event.category && <span className="block text-xs text-muted-foreground">{event.category.name}</span>}
                      </span>
                    </Link>
                    <EventRowMenu
                          event={event}
                          onDelete={() => handleDelete(event)}
                          onDuplicate={() => handleDuplicate(event)}
                          onCancel={() => setCancelTarget(event)}
                          onPostpone={() => setPostponeTarget(event)}
                        />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
                    <div>
                      <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Date</p>
                      <p className="text-foreground">{event.startDate ? dateFormatter.format(new Date(event.startDate)) : '--'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Sold</p>
                      <p className="font-space font-medium text-foreground">
                        {event.capacity ? `${numberFormatter.format(soldCount)} / ${numberFormatter.format(event.capacity)}` : '--'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Revenue</p>
                      <p className="font-space text-foreground">
                        {event.type === 'paid' && event.revenueTotal > 0 ? `₦${nairaFormatter.format(event.revenueTotal)}` : '--'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Status</p>
                      <div className="mt-0.5 flex gap-1.5">
                        <Badge className={event.type === 'free' ? 'bg-brand-mint text-brand-green' : 'bg-muted text-foreground'}>
                          {event.type === 'free' ? 'Free' : 'Paid'}
                        </Badge>
                        <Badge className={STATUS_BADGE_STYLES[displayStatus]}>{STATUS_LABEL[displayStatus]}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {cancelTarget && <CancelEventDialog event={cancelTarget} open onOpenChange={open => !open && setCancelTarget(null)} />}
      {postponeTarget && <PostponeEventDialog event={postponeTarget} open onOpenChange={open => !open && setPostponeTarget(null)} />}
    </div>
  )
}

function EventRowMenu({
  event,
  onDelete,
  onDuplicate,
  onCancel,
  onPostpone,
}: {
  event: ApiMyEvent
  onDelete: () => void
  onDuplicate: () => void
  onCancel: () => void
  onPostpone: () => void
}) {
  const navigate = useNavigate()
  // Mirrors the backend's own guard rails (cancelEvent/postponeEvent) —
  // no point showing an action that would just come back as a 400.
  const canCancel = event.status === 'approved' || event.status === 'postponed'
  const canPostpone = event.status === 'approved'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => navigate(`/organizer/event/${event._id}/type`)}>
          <Edit3 className="size-4 text-muted-foreground" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to={`/events/${event.slug}`} target="_blank" />}>
          <PlayCircle className="size-4 text-muted-foreground" />
          Preview
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to={`/organizer/events/${event._id}`} />}>
          <Users className="size-4 text-muted-foreground" />
          Attendance
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to={`/organizer/events/${event._id}/lineup`} />}>
          <Music2 className="size-4 text-muted-foreground" />
          Manage lineup
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/organizer/promotions" />}>
          <Star className="size-4 text-muted-foreground" />
          Promote
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onDuplicate}>
          <Copy className="size-4 text-muted-foreground" />
          Duplicate
        </DropdownMenuItem>
        {(canCancel || canPostpone) && <DropdownMenuSeparator />}
        {canPostpone && (
          <DropdownMenuItem onClick={onPostpone}>
            <CalendarClock className="size-4 text-muted-foreground" />
            Postpone
          </DropdownMenuItem>
        )}
        {canCancel && (
          <DropdownMenuItem onClick={onCancel} className="text-destructive">
            <Ban className="size-4" />
            Cancel event
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onDelete} className="text-destructive">
          <Trash2 className="size-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
