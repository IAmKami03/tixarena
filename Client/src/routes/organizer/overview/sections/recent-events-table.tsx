import { Link } from 'react-router'
import { ExternalLink, ListMusic, MoreHorizontal } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { StaggerContainer, StaggerItem } from '@/components/motion/stagger-list'
import type { OrganizerOverviewEvent } from '@/features/organizer-overview/api'

const dateFormatter = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
const numberFormatter = new Intl.NumberFormat('en-NG')

const STATUS_BADGE_STYLES: Record<string, string> = {
  live: 'bg-brand-mint text-brand-green',
  sold_out: 'bg-foreground text-background',
  draft: 'bg-muted text-muted-foreground',
  past: 'bg-muted text-muted-foreground',
  pending_approval: 'bg-amber-100 text-amber-700',
  rejected: 'bg-destructive/10 text-destructive',
  cancelled: 'bg-destructive/10 text-destructive',
  postponed: 'bg-amber-100 text-amber-700',
}

/**
 * The "Recent events" list — a real <table> from sm up, a stacked card
 * list below that (a 4-column table either clips or shrinks to
 * unreadable text on a phone). The ⋯ menu on each row links to real
 * destinations that already exist elsewhere in the app (the public event
 * page and the lineup editor), not placeholders.
 */
export function RecentEventsTable({ events }: { events: OrganizerOverviewEvent[] }) {
  return (
    <>
      <div className="mt-4 hidden overflow-hidden rounded-xl border border-border sm:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground uppercase">
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Sold</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <StaggerContainer as="tbody" className="divide-y divide-border">
            {events.map(event => (
              <EventRow key={event._id} event={event} />
            ))}
          </StaggerContainer>
        </table>
      </div>

      <StaggerContainer as="div" className="mt-4 flex flex-col gap-3 sm:hidden">
        {events.map(event => (
          <StaggerItem as="div" key={event._id} className="rounded-xl border border-border p-4">
            <div className="flex items-start justify-between gap-2">
              <Link to={`/organizer/events/${event._id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {event.coverImage && <img src={event.coverImage} alt="" className="size-full object-cover" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-foreground">{event.title}</span>
                  {event.category && <span className="block text-xs text-muted-foreground">{event.category}</span>}
                </span>
              </Link>
              <RowMenu event={event} />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-y-2 text-sm">
              <div>
                <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Date</p>
                <p className="text-foreground">{event.startDate ? dateFormatter.format(new Date(event.startDate)) : '--'}</p>
              </div>
              <div>
                <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Sold</p>
                <p className="font-space font-medium text-foreground">
                  {event.capacity ? `${numberFormatter.format(event.soldCount)} / ${numberFormatter.format(event.capacity)}` : '—'}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Status</p>
                <Badge className={STATUS_BADGE_STYLES[event.status] ?? 'bg-muted text-muted-foreground'}>{event.statusLabel}</Badge>
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </>
  )
}

function RowMenu({ event }: { event: OrganizerOverviewEvent }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem render={<Link to={`/events/${event.slug}`} target="_blank" />}>
          <ExternalLink className="size-4 text-muted-foreground" />
          View public page
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to={`/organizer/events/${event._id}/lineup`} />}>
          <ListMusic className="size-4 text-muted-foreground" />
          Manage lineup
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function EventRow({ event }: { event: OrganizerOverviewEvent }) {
  return (
    <StaggerItem as="tr">
      <td className="px-4 py-3">
        <Link to={`/organizer/events/${event._id}`} className="flex items-center gap-3">
          <span className="size-9 shrink-0 overflow-hidden rounded-lg bg-muted">
            {event.coverImage && <img src={event.coverImage} alt="" className="size-full object-cover" />}
          </span>
          <span>
            <span className="block font-medium text-foreground">{event.title}</span>
            {event.category && <span className="block text-xs text-muted-foreground">{event.category}</span>}
          </span>
        </Link>
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {event.startDate ? dateFormatter.format(new Date(event.startDate)) : '--'}
      </td>
      <td className="px-4 py-3 font-space font-medium text-foreground">
        {event.capacity ? `${numberFormatter.format(event.soldCount)} / ${numberFormatter.format(event.capacity)}` : '—'}
      </td>
      <td className="px-4 py-3">
        <Badge className={STATUS_BADGE_STYLES[event.status] ?? 'bg-muted text-muted-foreground'}>{event.statusLabel}</Badge>
      </td>
      <td className="px-4 py-3 text-right">
        <RowMenu event={event} />
      </td>
    </StaggerItem>
  )
}
