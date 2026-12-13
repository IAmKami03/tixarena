import { ArrowRight, Loader2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import ActionBtn from '@/components/ui/action-btn'
import { EventCard } from '@/components/event-card'
import { EventCardSkeleton, SpotlightSkeleton } from '@/components/event-card-skeleton'
import { Carousel, CarouselAutoplay, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { FilterSidebar } from '@/routes/main/explore/sections/filter-sidebar'
import { priceOptionToFilters, type PriceOptionValue } from '@/routes/main/explore/sections/price-options'
import { SearchFilterBar } from '@/routes/main/explore/sections/search-filter-bar'
import { useEventsInfinite, useSpotlightEvents } from '@/features/events/use-events'
import { mapEventToCard } from '@/features/events/adapters'
import { useSavedEvents, useToggleSaveEvent } from '@/features/saved-events/use-events'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import type { EventsFilters } from '@/features/events/types'

export default function Explore() {
  // Was local useState<Set<string>> before — looked like it worked (the
  // heart filled in) but never called any API, so nothing actually
  // persisted and it disagreed with the real Saved Events list. Same
  // shared hook every other EventCard heart button already uses.
  const { data: savedEvents } = useSavedEvents()
  const { toggle } = useToggleSaveEvent()
  const savedIds = new Set((savedEvents ?? []).map(e => e._id))

  // Seeded once from the URL on first render — this is how Home's search
  // bar and the "Browse by vibe" category cards hand off to Explore
  // (`/explore?q=...` / `/explore?category=...`). Read with the lazy
  // useState initializer, not a useEffect, so the very first fetch already
  // has the right filters instead of firing once unfiltered then refetching.
  const [searchParams] = useSearchParams()

  // Raw UI state — kept separate from EventsFilters because a couple of
  // controls (price radio, sort's "trending") don't map 1:1 to API params.
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '')
  const [city, setCity] = useState('all')
  const [type, setType] = useState<EventsFilters['type'] | 'all'>('all')
  const [sort, setSort] = useState<EventsFilters['sort'] | 'trending'>('trending')
  const [categoryIds, setCategoryIds] = useState<string[]>(() => {
    const category = searchParams.get('category')
    return category ? category.split(',').filter(Boolean) : []
  })
  const [when, setWhen] = useState<EventsFilters['when'] | 'any'>('any')
  const [price, setPrice] = useState<PriceOptionValue>('any')

  const debouncedSearch = useDebouncedValue(search)

  const toggleCategory = (categoryId: string) => {
    setCategoryIds(prev => (prev.includes(categoryId) ? prev.filter(id => id !== categoryId) : [...prev, categoryId]))
  }

  // Single translation point from "what the UI shows" to "what the backend
  // accepts" — see listPublicEvents in event.controller.ts for the other
  // side of this contract.
  const filters: EventsFilters = useMemo(
    () => ({
      q: debouncedSearch || undefined,
      category: categoryIds.length ? categoryIds : undefined,
      city: city === 'all' ? undefined : city,
      when: when === 'any' ? undefined : when,
      sort: sort === 'trending' ? undefined : sort,
      // `type` from the Free/Paid toggle wins over the price-radio's
      // `type: 'free'` if both are somehow active — toggle is the more
      // explicit signal so it goes last.
      ...priceOptionToFilters(price),
      ...(type !== 'all' ? { type } : {}),
    }),
    [debouncedSearch, categoryIds, city, when, sort, price, type]
  )

  // Separate from the main grid — only events actually promoted for the
  // 'spotlight' package/placement land here (see PLACEMENT_PACKAGES in
  // event.controller.ts). No fallback to "just show the first event" when
  // nothing's promoted; the carousel simply doesn't render.
  //
  // Fetches up to 6, not 1 — every organizer who's currently paying for
  // spotlight/homepage-hero placement should get shown here, not just
  // whichever one happens to sort first. A single-card version used to
  // fetch only 1 and take events[0], so with two people promoting at once
  // only the more-recently-started promotion ever appeared — the other
  // one was fetched by the server just fine, the client just never asked
  // for more than one and never rendered past the first.
  const { data: spotlightData, isLoading: isSpotlightLoading } = useSpotlightEvents('spotlight', 6)
  const spotlightEvents = (spotlightData?.events ?? []).map(mapEventToCard)

  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useEventsInfinite(filters, 9)

  const events = data?.pages.flatMap(page => page.events) ?? []
  const total = data?.pages[0]?.meta.total ?? 0
  // Deliberately NOT filtered to exclude whatever's in the spotlight
  // carousel above — spotlight is extra visibility for an event, not a
  // replacement for its normal spot in the grid. Someone just scrolling
  // the grid (not the carousel) should still run into that event; showing
  // it twice is the intended trade-off, not a bug to dedupe away.
  const gridEvents = events.map(mapEventToCard)

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-10 sm:px-8">
      <p className="text-xs font-medium tracking-wide text-amber-500 uppercase">— {city === 'all' ? 'All locations' : city}</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">Explore events</h1>
      <p className="mt-2 text-sm text-muted-foreground uppercase">
        {isLoading ? 'Loading…' : <>Showing <span className="font-semibold text-foreground">{gridEvents.length}</span> of {total} events</>}
      </p>

      <div className="mt-6">
        <SearchFilterBar
          search={search}
          onSearchChange={setSearch}
          city={city}
          onCityChange={setCity}
          type={type}
          onTypeChange={setType}
          sort={sort}
          onSortChange={setSort}
        />
      </div>

      <div className="mt-8 flex flex-col gap-8 border-t border-border pt-8 lg:flex-row">
        <FilterSidebar
          selectedCategoryIds={categoryIds}
          onCategoryToggle={toggleCategory}
          onCategorySelect={id => setCategoryIds(id === 'all' ? [] : [id])}
          when={when}
          onWhenChange={setWhen}
          price={price}
          onPriceChange={setPrice}
        />

        <div className="flex-1">
          {isError && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              <p className="font-medium">Couldn't reach the events API.</p>
              <p className="mt-1 text-destructive/80">
                {error instanceof Error ? error.message : 'Unknown error'} — check the backend is running and that
                VITE_API_URL / CLIENT_URL line up between client and server.
              </p>
            </div>
          )}

          {/* Pending state — skeletons instead of a blank page while the
              first request to the (not-yet-connected, or just slow) backend
              is in flight. */}
          {isSpotlightLoading && <SpotlightSkeleton />}
          {isLoading && (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          )}

          {!isSpotlightLoading && spotlightEvents.length > 0 && (
            <Carousel opts={{ loop: spotlightEvents.length > 1 }} className="group/spotlight relative mb-6">
              {spotlightEvents.length > 1 && <CarouselAutoplay />}
              <CarouselContent>
                {spotlightEvents.map(event => (
                  <CarouselItem key={event.slug}>
                    <EventCard
                      event={event}
                      variant="spotlight"
                      saved={savedIds.has(event._id)}
                      onToggleSave={() => toggle(event._id, savedIds.has(event._id))}
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
              {spotlightEvents.length > 1 && (
                <>
                  <CarouselPrevious className="absolute top-1/2 left-3 -translate-y-1/2 opacity-0 transition-opacity group-hover/spotlight:opacity-100" />
                  <CarouselNext className="absolute top-1/2 right-3 -translate-y-1/2 opacity-0 transition-opacity group-hover/spotlight:opacity-100" />
                </>
              )}
            </Carousel>
          )}

          {!isError && !isLoading && gridEvents.length === 0 && (
            <p className="text-sm text-muted-foreground">No events match those filters yet — try widening them.</p>
          )}

          {!isLoading && (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {gridEvents.map(event => (
                <EventCard
                  key={event.slug}
                  event={event}
                  saved={savedIds.has(event._id)}
                  onToggleSave={() => toggle(event._id, savedIds.has(event._id))}
                />
              ))}
            </div>
          )}

          {hasNextPage && (
            <div className="mt-10 flex justify-center">
              <ActionBtn
                text={
                  isFetchingNextPage ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <>Load more events <ArrowRight className="size-4" /></>
                  )
                }
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
