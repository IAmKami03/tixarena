import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Loader2 } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useMyEvents } from '@/features/organizer-events/use-organizer-events'
import { useEventAttendees } from '@/features/organizer-attendees/use-organizer-attendees'
import { AccountBanner } from '@/components/organizer/account-banner'
import { EventSelector } from '@/components/organizer/event-selector'
import { ScanPanel } from './sections/scan-panel'
import { ManualLookup } from './sections/manual-lookup'

export default function OrganizerCheckIn() {
  const { user } = useCurrentUser()
  const { data: eventsPage } = useMyEvents()
  const [bannerDismissed, setBannerDismissed] = useState(false)
  // Same ?event=<id> deep-link support as the Attendees page — see the
  // comment there for why the fallback re-checks membership each time.
  const [searchParams] = useSearchParams()
  const [pickedEventId, setEventId] = useState<string | undefined>(searchParams.get('event') ?? undefined)

  const events = eventsPage?.events
  // Derived, not synced in an effect: fall back to the first event when the
  // picked/linked id isn't one of this organizer's events.
  const eventId =
    !events || events.length === 0 || (pickedEventId && events.some(event => event._id === pickedEventId))
      ? pickedEventId
      : events[0]._id

  const { data } = useEventAttendees(eventId, {})

  return (
    <div className="mx-auto max-w-4xl">
      {!bannerDismissed && user?.organizerProfile && (
        <AccountBanner profile={user.organizerProfile} onDismiss={() => setBannerDismissed(true)} />
      )}

      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">At the Gate</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Check-in</h1>
      <p className="mt-1 text-sm text-muted-foreground">Scan tickets at the door, fast, even offline.</p>

      {!events ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : events.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">You don't have any events yet.</p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <EventSelector events={events} value={eventId} onChange={setEventId} />
            {data && (
              <div className="flex flex-1 items-center gap-3 sm:max-w-xs">
                <span className="shrink-0 text-sm font-medium text-foreground">
                  {data.stats.checkedIn} of {data.stats.total} checked in
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-brand-green transition-all"
                    style={{ width: `${data.stats.total ? (data.stats.checkedIn / data.stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <ScanPanel eventId={eventId} />
            <ManualLookup eventId={eventId} />
          </div>
        </>
      )}
    </div>
  )
}
