import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { StaggerContainer, StaggerItem } from '@/components/motion/stagger-list'
import { formatTicketCodeForDisplay } from '@/features/tickets/adapters'
import type { AttendeeTicket, AttendeeTicketStatus } from '@/features/organizer-attendees/api'

const dateFormatter = new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

// Mirrors initialsFromName in navbar.tsx — kept local since it's a
// one-line helper, not worth sharing a module for.
function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'A'
}

function AttendeeAvatar({ ticket, className }: { ticket: AttendeeTicket; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarImage src={ticket.attendee?.avatarUrl} alt={ticket.attendeeName} />
      <AvatarFallback className="bg-muted text-xs text-muted-foreground">{initialsFromName(ticket.attendeeName)}</AvatarFallback>
    </Avatar>
  )
}

const STATUS_LABEL: Record<AttendeeTicketStatus, string> = {
  valid: 'Not checked in',
  checked_in: 'Checked in',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

const STATUS_BADGE_STYLES: Record<AttendeeTicketStatus, string> = {
  valid: 'bg-muted text-muted-foreground',
  checked_in: 'bg-brand-mint text-brand-green',
  cancelled: 'bg-destructive/10 text-destructive',
  refunded: 'bg-destructive/10 text-destructive',
}

export function AttendeesTable({ tickets }: { tickets: AttendeeTicket[] }) {
  if (tickets.length === 0) {
    return (
      <div className="mt-4 rounded-xl border border-border px-4 py-6 text-center text-sm text-muted-foreground">
        No attendees match this search.
      </div>
    )
  }

  return (
    <>
      {/* Table from sm up — a 5-column table on a phone either gets
          clipped or forces a tiny unreadable font, so mobile gets its own
          stacked card per attendee instead. */}
      <div className="mt-4 hidden overflow-hidden rounded-xl border border-border sm:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground uppercase">
              <th className="px-4 py-3 font-medium">Attendee</th>
              <th className="px-4 py-3 font-medium">Ticket type</th>
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">Checked in</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <StaggerContainer as="tbody" className="divide-y divide-border">
            {tickets.map(ticket => (
              <StaggerItem as="tr" key={ticket._id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <AttendeeAvatar ticket={ticket} className="size-8" />
                    <div>
                      <span className="block font-medium text-foreground">{ticket.attendeeName}</span>
                      <span className="block text-xs text-muted-foreground">{ticket.attendeeEmail}</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{ticket.ticketType?.name ?? 'Free RSVP'}</td>
                <td className="px-4 py-3 font-space text-muted-foreground">{formatTicketCodeForDisplay(ticket.code)}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {ticket.checkedInAt ? dateFormatter.format(new Date(ticket.checkedInAt)) : '—'}
                </td>
                <td className="px-4 py-3">
                  <Badge className={STATUS_BADGE_STYLES[ticket.status]}>{STATUS_LABEL[ticket.status]}</Badge>
                </td>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </table>
      </div>

      <StaggerContainer as="div" className="mt-4 flex flex-col gap-3 sm:hidden">
        {tickets.map(ticket => (
          <StaggerItem as="div" key={ticket._id} className="rounded-xl border border-border p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <AttendeeAvatar ticket={ticket} className="size-9" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{ticket.attendeeName}</p>
                  <p className="truncate text-xs text-muted-foreground">{ticket.attendeeEmail}</p>
                </div>
              </div>
              <Badge className={STATUS_BADGE_STYLES[ticket.status]}>{STATUS_LABEL[ticket.status]}</Badge>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
              <div>
                <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Ticket type</p>
                <p className="text-foreground">{ticket.ticketType?.name ?? 'Free RSVP'}</p>
              </div>
              <div>
                <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Reference</p>
                <p className="font-space text-foreground">{formatTicketCodeForDisplay(ticket.code)}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Checked in</p>
                <p className="text-foreground">{ticket.checkedInAt ? dateFormatter.format(new Date(ticket.checkedInAt)) : '—'}</p>
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </>
  )
}
