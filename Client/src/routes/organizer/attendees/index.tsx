import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Download, Loader2, Search } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useMyEvents } from '@/features/organizer-events/use-organizer-events'
import { useEventAttendees, useExportAttendeesCsv } from '@/features/organizer-attendees/use-organizer-attendees'
import type { AttendeeStatusFilter } from '@/features/organizer-attendees/api'
import { AccountBanner } from '@/components/organizer/account-banner'
import { EventSelector } from '@/components/organizer/event-selector'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatPills } from './sections/stat-pills'
import { StatusFilter } from './sections/status-filter'
import { AttendeesTable } from './sections/attendees-table'

export default function OrganizerAttendees() {
  const { user } = useCurrentUser()
  const { data: eventsPage } = useMyEvents()
  const [bannerDismissed, setBannerDismissed] = useState(false)
  // Pre-selects from ?event=<id> when arriving via a link like the event
  // detail page's "Attendees" quick action — falls back to the first event
  // once the list loads if there was no param (or it didn't match anything).
  const [searchParams] = useSearchParams()
  const [pickedEventId, setEventId] = useState<string | undefined>(searchParams.get('event') ?? undefined)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<AttendeeStatusFilter>('all')
  const [page, setPage] = useState(1)
  const exportCsv = useExportAttendeesCsv()

  const events = eventsPage?.events
  // Derived, not synced in an effect: fall back to the first event when the
  // picked/linked id isn't one of this organizer's events.
  const eventId =
    !events || events.length === 0 || (pickedEventId && events.some(event => event._id === pickedEventId))
      ? pickedEventId
      : events[0]._id

  const { data, isLoading, isFetching } = useEventAttendees(eventId, { search: search || undefined, status, page })
  const selectedEvent = events?.find(event => event._id === eventId)

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      {!bannerDismissed && user?.organizerProfile && (
        <AccountBanner profile={user.organizerProfile} onDismiss={() => setBannerDismissed(true)} />
      )}

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Manage</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">Attendees</h1>
          <p className="mt-1 text-sm text-muted-foreground">See who's coming to each event and report the guest list.</p>
        </div>
        <Button
          variant="outline"
          disabled={!eventId || exportCsv.isPending}
          onClick={() => eventId && exportCsv.mutate({ eventId, eventTitle: selectedEvent?.title })}
        >
          <Download />
          Export CSV
        </Button>
      </div>

      {!events ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : events.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">You don't have any events yet.</p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <EventSelector events={events} value={eventId} onChange={setEventId} />
            {data && <StatPills total={data.stats.total} checkedIn={data.stats.checkedIn} notIn={data.stats.notIn} />}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={e => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search name, email or reference"
                className="h-9 pl-8"
              />
            </div>
            <StatusFilter
              value={status}
              onChange={value => {
                setStatus(value)
                setPage(1)
              }}
            />
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <AttendeesTable tickets={data?.tickets ?? []} />

              {data && data.meta.totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                  <span>
                    Page {data.meta.currentPage} of {data.meta.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page <= 1 || isFetching} onClick={() => setPage(p => p - 1)}>
                      Previous
                    </Button>
                    <Button variant="outline" size="sm" disabled={!data.meta.hasMore || isFetching} onClick={() => setPage(p => p + 1)}>
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
