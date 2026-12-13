import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ChevronDown, MapPin, Search } from 'lucide-react'
import { Carousel, CarouselAutoplay, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { EventCard, type EventCardData } from '@/components/event-card'

export function Hero({
  events,
  isLoading,
  total,
  savedIds,
  onToggleSave,
}: {
  events: EventCardData[]
  isLoading: boolean
  total?: number
  savedIds?: Set<string>
  onToggleSave?: (eventId: string, isSaved: boolean) => void
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore')
  }

  return (
    <section className="relative overflow-hidden bg-brand-green-dark text-white">
      <img
        src="/hero-bg.svg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div className="relative mx-auto grid max-w-6xl xl:max-w-[1320px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-14 lg:py-20">
        
        {/* LEFT */}
        <div className="flex min-w-0 flex-col">
          <p className="text-xs font-medium tracking-wide text-white/60 uppercase">
            {typeof total === 'number' ? `— ${total} events · Lagos` : '— Discover what\'s on'}
          </p>

          <h1 className="mt-3 text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Find events
            <br />
            worth <span className="text-amber-400">showing</span>
            <br />
            up for.
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-white/70 sm:text-lg">
            Concerts, conferences, parties and more — real tickets, instant entry, and none of the group-chat wahala.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 flex items-center gap-2 rounded-sm bg-white p-1.5 pl-4 text-neutral-900 shadow-lg"
          >
            <Search className="size-4 shrink-0 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search events, artists and venues"
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-neutral-400"
            />
            <span className="hidden h-6 w-px bg-neutral-200 sm:block" />
            <button
              type="button"
              className="hidden shrink-0 items-center gap-1 text-sm text-neutral-500 sm:flex"
            >
              <MapPin className="size-4" />
              Lagos
              <ChevronDown className="size-3.5" />
            </button>
            <button
              type="submit"
              className="shrink-0 rounded-sm bg-brand-green px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-green/90"
            >
              Search
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-white/60">
            <span>Popular:</span>
            {['Afrobeats', 'Tech', 'Comedy', 'Detty December'].map((tag, i, arr) => (
              <span key={tag}>
                <button
                  type="button"
                  onClick={() => navigate(`/explore?q=${encodeURIComponent(tag)}`)}
                  className="hover:text-white hover:underline"
                >
                  {tag}
                </button>
                {i < arr.length - 1 && <span className="ml-2 text-white/30">·</span>}
              </span>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        {isLoading ? (
          <div className="aspect-[4/3] w-full animate-pulse rounded-2xl bg-white/10 lg:max-w-md lg:justify-self-end" />
        ) : events.length > 0 ? (
          <Carousel
            opts={{ loop: events.length > 1 }}
            className="w-full lg:max-w-md lg:justify-self-end"
          >
            <CarouselAutoplay />
            <CarouselContent>
              {events.map(event => (
                <CarouselItem key={event.slug}>
                  <EventCard
                    event={event}
                    variant="featured"
                    className="text-foreground"
                    saved={savedIds?.has(event._id)}
                    onToggleSave={
                      onToggleSave
                        ? () => onToggleSave(event._id, savedIds?.has(event._id) ?? false)
                        : undefined
                    }
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        ) : null}
      </div>
    </section>
  )
}
