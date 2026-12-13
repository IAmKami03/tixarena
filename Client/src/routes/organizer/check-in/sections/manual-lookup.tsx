import { useState } from 'react'
import { CheckCircle2, Loader2, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useEventAttendees } from '@/features/organizer-attendees/use-organizer-attendees'
import { useCheckInTicket } from '@/features/organizer-checkin/use-organizer-checkin'

function initials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function ManualLookup({ eventId }: { eventId: string | undefined }) {
  const [search, setSearch] = useState('')
  const { data, isLoading } = useEventAttendees(eventId, { search: search || undefined })
  const checkIn = useCheckInTicket(eventId)

  return (
    <div className="rounded-2xl border border-border p-5">
      <p className="text-sm font-semibold text-foreground">Manual lookup</p>
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search name or ref…"
          className="h-9 pl-8"
        />
      </div>

      <div className="mt-3 flex flex-col divide-y divide-border">
        {isLoading && (
          <div className="flex justify-center py-6">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        )}

        {!isLoading && data?.tickets.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">No attendees found.</p>
        )}

        {data?.tickets.map(ticket => (
          <div key={ticket._id} className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                {initials(ticket.attendeeName)}
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">{ticket.attendeeName}</p>
                <p className="text-xs text-muted-foreground">
                  {ticket.ticketType?.name ?? 'Free RSVP'} · {ticket.code}
                </p>
              </div>
            </div>

            {ticket.status === 'checked_in' ? (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-mint text-brand-green">
                <CheckCircle2 className="size-4" />
              </span>
            ) : (
              <Button
                size="sm"
                variant="outline"
                disabled={checkIn.isPending}
                onClick={() => checkIn.mutate(ticket.code)}
              >
                Check in
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
