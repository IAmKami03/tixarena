import * as React from 'react'
import Autoplay from 'embla-carousel-autoplay'
import { Link } from 'react-router'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { EventCard, type EventCardData } from '@/components/event-card'
import { EventCardSkeleton } from '@/components/event-card-skeleton'

export function FeaturedThisWeek({
  events,
  isLoading,
  savedIds,
  onToggleSave,
}: {
  events: EventCardData[]
  isLoading: boolean
  savedIds?: Set<string>
  onToggleSave?: (eventId: string, isSaved: boolean) => void
}) {
  // Lazy useState init: created once, and safe to read during render
  // (unlike ref.current).
  const [autoplay] = React.useState(() =>
    Autoplay({
      delay: 5000,
      stopOnInteraction: true, // stops after user clicks an arrow
      stopOnMouseEnter: true,
    })
  )

  return (
    <section className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-16 sm:px-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— Handpicked</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Featured this week
          </h2>
        </div>
        <Link
          to="/explore"
          className="hidden shrink-0 text-sm font-medium text-brand-green hover:underline sm:block"
        >
          View All →
        </Link>
      </div>

      {isLoading && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!isLoading && events.length === 0 && (
        <p className="mt-8 text-sm text-muted-foreground">No events live yet — check back soon.</p>
      )}

      {!isLoading && events.length > 0 && (
        <Carousel
          className="mt-8"
          opts={{ loop: events.length > 1, align: 'start' }}
          plugins={[autoplay]}
        >
          <CarouselContent>
            {events.map(event => (
              <CarouselItem key={event.slug} className="basis-3/4 sm:basis-1/2 lg:basis-1/4">
                <EventCard
                  event={event}
                  saved={savedIds?.has(event._id)}
                  onToggleSave={onToggleSave ? () => onToggleSave(event._id, savedIds?.has(event._id) ?? false) : undefined}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute top-1/2 -left-4 -translate-y-1/2 bg-background" />
          <CarouselNext className="absolute top-1/2 -right-4 -translate-y-1/2 bg-background" />
        </Carousel>
      )}
    </section>
  )
}
