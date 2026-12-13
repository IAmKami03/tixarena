import { ArrowUpRight, Heart } from 'lucide-react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { FadeImage } from '@/components/motion/fade-image'
import { cn } from '@/lib/utils'

export interface EventCardData {
  _id: string
  slug: string
  image: string
  refNumber: string
  category: string
  title: string
  dateLabel: string
  venue: string
  price: string
  priceCaption?: string
  featured?: boolean
}

function SaveButton({ saved, onToggle }: { saved?: boolean; onToggle?: () => void }) {
  return (
    <button
      type="button"
      onClick={e => {
        // Stop this click from also triggering the card's own Link navigation.
        e.preventDefault()
        e.stopPropagation()
        onToggle?.()
      }}
      aria-label={saved ? 'Remove from saved events' : 'Save event'}
      aria-pressed={saved}
      className="flex size-7 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60"
    >
      <Heart className={cn('size-3.5', saved && 'fill-current text-amber-400')} />
    </button>
  )
}

/**
 * The whole card is one click target (wrapped in a single <Link>) — every
 * visible element inside (image, price, the "Get tickets" button) is purely
 * visual, not a separate link. Only the save/heart button opts out of that,
 * via stopPropagation, since it has its own distinct action.
 *
 * 'featured' — full "Get tickets" CTA, vertical layout. Used for the hero spotlight card.
 * 'compact' — small arrow-icon CTA, vertical layout. Used in grids/rows.
 * 'spotlight' — horizontal layout with an accent border. Used for the top pick on Explore.
 */
export function EventCard({
  event,
  variant = 'compact',
  saved,
  onToggleSave,
  className,
}: {
  event: EventCardData
  variant?: 'featured' | 'compact' | 'spotlight'
  saved?: boolean
  onToggleSave?: () => void
  className?: string
}) {
  if (variant === 'spotlight') {
    return (
      <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 350, damping: 25 }}>
        <Link to={`/events/${event.slug}`} className="block">
          <Card
            className={cn(
              // Explicit height, not left to flex-stretch against whatever
              // height the text column happens to compute to — that meant
              // the card's shape shifted per event (a longer title made it
              // taller, which also stretched a tall/portrait image into a
              // different crop). Fixed height means every spotlight card
              // is the same shape and the image just gets cropped to fit
              // it via object-cover, never the other way around.
              'group h-56 flex-row overflow-hidden gap-0 border-amber-400 py-0 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-black/10 sm:h-64',
              className
            )}
          >
            <div className="relative h-full w-2/5 shrink-0 overflow-hidden">
              <FadeImage
                src={event.image}
                alt={event.title}
                containerClassName="h-full w-full"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
              />
              {event.featured && (
                <Badge className="absolute top-3 left-3 gap-1 bg-amber-500 text-white">★ Featured</Badge>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 p-5">
              <span className="text-xs font-medium tracking-wide text-brand-green uppercase">
                {event.category}
              </span>
              <p className="truncate text-xl font-bold text-foreground">{event.title}</p>
              <p className="truncate text-sm text-muted-foreground">
                {event.dateLabel} · {event.venue}
              </p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="truncate font-space text-lg font-semibold text-foreground">{event.price}</p>
                <span className="shrink-0 rounded-md bg-brand-green px-4 py-2 text-sm font-medium text-white">
                  Get tickets
                </span>
              </div>
            </div>
          </Card>
        </Link>
      </motion.div>
    )
  }

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 350, damping: 25 }}>
      <Link to={`/events/${event.slug}`} className="block">
        <Card
          className={cn(
            'group overflow-hidden py-0 gap-0 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-black/10',
            className
          )}
        >
          <div className="relative overflow-hidden">
            <FadeImage
              src={event.image}
              alt={event.title}
              containerClassName="aspect-4/3 w-full"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
            />
            <div className="absolute top-3 left-3 flex items-center gap-2">
              {event.featured && (
                <Badge className="gap-1 bg-amber-500 text-white">★ Featured</Badge>
              )}
              {onToggleSave && (
                <span
                  className={cn(
                    'text-xs font-medium text-white drop-shadow',
                    // Once there's a Featured badge to sit next to, the plain
                    // drop-shadow text reads poorly against a busy photo —
                    // give it the same dark pill treatment the non-save
                    // variant already uses below.
                    event.featured && 'rounded-full bg-black/50 px-2 py-0.5 text-[10px] drop-shadow-none'
                  )}
                >
                  №{event.refNumber}
                </span>
              )}
            </div>
            {onToggleSave ? (
              <div className="absolute top-3 right-3">
                <SaveButton saved={saved} onToggle={onToggleSave} />
              </div>
            ) : (
              <span className="absolute top-3 right-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white">
                №{event.refNumber}
              </span>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-1.5 p-4">
            <span className="text-xs font-medium tracking-wide text-brand-green uppercase">
              {event.category}
            </span>
            <p className="truncate text-base font-semibold text-foreground">{event.title}</p>
            <p className="truncate text-sm text-muted-foreground">
              {event.dateLabel} · {event.venue}
            </p>

            <div className="mt-2 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-space text-base font-semibold text-foreground">{event.price}</p>
                {event.priceCaption && (
                  <p className="truncate text-xs text-muted-foreground">{event.priceCaption}</p>
                )}
              </div>

              {variant === 'featured' ? (
                <span className="shrink-0 rounded-md bg-brand-green px-4 py-2 text-sm font-medium text-white">
                  Get tickets
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors group-hover:border-brand-green group-hover:text-brand-green"
                >
                  <ArrowUpRight className="size-4" />
                </span>
              )}
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  )
}
