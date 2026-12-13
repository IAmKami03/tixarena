import { EventCard } from '@/components/event-card'
import { EventCardSkeleton } from '@/components/event-card-skeleton'
import { mapEventToCard } from '@/features/events/adapters'
import { useSavedEvents, useToggleSaveEvent } from '@/features/saved-events/use-events'

export default function SavedEvents() {
  const { data: savedEvents, isLoading, isError } = useSavedEvents()
  const { toggle } = useToggleSaveEvent()

  const events = (savedEvents ?? []).map(mapEventToCard)

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-10 sm:px-8">
      <p className="text-xs font-medium tracking-wide text-amber-500 uppercase">— Your events</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-foreground">Saved Events</h1>

      {isError && <p className="mt-8 text-sm text-destructive">Couldn't load your saved events. Try refreshing.</p>}

      {isLoading && (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!isLoading && !isError && events.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map(event => (
            <EventCard key={event.slug} event={event} saved onToggleSave={() => toggle(event._id, true)} />
          ))}
        </div>
      )}

      {!isLoading && !isError && events.length === 0 && (
        <p className="mt-14 text-center text-sm text-muted-foreground">
          No saved events yet — tap the heart on any event to save it here.
        </p>
      )}
    </div>
  )
}
