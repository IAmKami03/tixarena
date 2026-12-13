import * as React from 'react'
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]   // ← added

type CarouselContextValue = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: CarouselApi
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context) throw new Error('Carousel sub-components must be used within <Carousel />')
  return context
}

function Carousel({
  opts,
  plugins,                                         // ← added
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  opts?: CarouselOptions
  plugins?: CarouselPlugin                          // ← added
}) {
  const [carouselRef, api] = useEmblaCarousel(
    { align: 'start', duration: 20, ...opts },      // duration 20 = snappier
    plugins                                         // ← added
  )
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)

  const onSelect = React.useCallback((emblaApi: NonNullable<CarouselApi>) => {
    setCanScrollPrev(emblaApi.canScrollPrev())
    setCanScrollNext(emblaApi.canScrollNext())
  }, [])

  React.useEffect(() => {
    if (!api) return
    // Initial read from the Embla instance (an external system) — the
    // subscriptions below keep it in sync afterwards.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    onSelect(api)
    api.on('select', onSelect)
    api.on('reInit', onSelect)
    return () => {
      api.off('select', onSelect)
      api.off('reInit', onSelect)
    }
  }, [api, onSelect])

  const scrollPrev = React.useCallback(() => api?.scrollPrev(), [api])
  const scrollNext = React.useCallback(() => api?.scrollNext(), [api])

  return (
    <CarouselContext.Provider value={{ carouselRef, api, scrollPrev, scrollNext, canScrollPrev, canScrollNext }}>
      <div className={cn('relative min-w-0', className)} role="region" aria-roledescription="carousel" {...props}>
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

// ---------- keep the rest of your code EXACTLY the same ----------
function CarouselContent({ className, ...props }: React.ComponentProps<'div'>) {
  const { carouselRef } = useCarousel()
  return (
    <div ref={carouselRef} className="min-w-0 w-full overflow-hidden">
      <div className={cn('flex -ml-4', className)} {...props} />
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      className={cn('min-w-0 shrink-0 grow-0 basis-full pl-4', className)}
      {...props}
    />
  )
}

function CarouselPrevious({ className, ...props }: React.ComponentProps<typeof Button>) {
  const { scrollPrev, canScrollPrev } = useCarousel()
  return (
    <Button
      variant="outline"
      size="icon"
      className={cn('rounded-full', className)}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      aria-label="Previous slide"
      {...props}
    >
      <ArrowLeft />
    </Button>
  )
}

function CarouselNext({ className, ...props }: React.ComponentProps<typeof Button>) {
  const { scrollNext, canScrollNext } = useCarousel()
  return (
    <Button
      variant="outline"
      size="icon"
      className={cn('rounded-full', className)}
      disabled={!canScrollNext}
      onClick={scrollNext}
      aria-label="Next slide"
      {...props}
    >
      <ArrowRight />
    </Button>
  )
}

/**
 * Auto-advances a Carousel every `intervalMs`, pausing while the person is
 * actively dragging/interacting with it — shared between Hero's carousel
 * and Explore's spotlight carousel rather than each having its own copy.
 * Must be rendered as a child of <Carousel>, same as any other
 * useCarousel() consumer.
 */
function CarouselAutoplay({ intervalMs = 6000 }: { intervalMs?: number }) {
  const { api } = useCarousel()
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)

  React.useEffect(() => {
    if (!api) return

    const start = () => {
      stop()
      timerRef.current = setInterval(() => api.scrollNext(), intervalMs)
    }
    const stop = () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }

    start()
    api.on('pointerDown', stop)
    api.on('pointerUp', start)

    return () => {
      stop()
      api.off('pointerDown', stop)
      api.off('pointerUp', start)
    }
  }, [api, intervalMs])

  return null
}

export { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, CarouselAutoplay, useCarousel }