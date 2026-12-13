import { ArrowUpRight, Clock, Heart, MapPin, Mic2 } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { toast } from 'react-toastify'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import ActionBtn from '@/components/ui/action-btn'
import { EventCard } from '@/components/event-card'
import { FadeImage } from '@/components/motion/fade-image'
import { EventCardSkeleton, SpotlightSkeleton } from '@/components/event-card-skeleton'
import { ReportEventDialog } from '@/components/events/report-event-dialog'
import { TicketSelector } from '@/routes/main/event-details/sections/ticket-selector'
import { useEventDetail, useRelatedEvents } from '@/features/events/use-events'
import { mapApiEventDetailToView, mapEventToCard } from '@/features/events/adapters'
import { useSavedEvents, useToggleSaveEvent } from '@/features/saved-events/use-events'
import { cn } from '@/lib/utils'

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'EV'
}

export default function EventDetails() {
  const { slug } = useParams<{ slug: string }>()
  const { data: apiEvent, isLoading, isError } = useEventDetail(slug)
  const { data: savedEvents } = useSavedEvents()
  const { toggle } = useToggleSaveEvent()

  const event = apiEvent ? mapApiEventDetailToView(apiEvent) : undefined
  const isSaved = Boolean(apiEvent && savedEvents?.some(e => e._id === apiEvent._id))

  const { data: relatedApiEvents } = useRelatedEvents(apiEvent?.category?._id, event?.slug ?? '')
  const relatedEvents = (relatedApiEvents ?? []).map(mapEventToCard)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-6 sm:px-8">
        <div className="aspect-video w-full animate-pulse rounded-2xl bg-muted sm:aspect-21/9" />
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-24 w-full animate-pulse rounded bg-muted" />
          </div>
          <SpotlightSkeleton />
        </div>
      </div>
    )
  }

  if (isError || !event) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">Event not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This event may have been removed, isn't approved yet, or the link is out of date.
        </p>
        <Link to="/explore" className="mt-6 inline-block">
          <ActionBtn text="Browse events" classname="bg-brand-green text-white hover:bg-brand-green/90" />
        </Link>
      </div>
    )
  }

  const infoStrip = [
    { icon: Clock, label: 'Date & time', value: event.dateLabel, caption: event.type === 'free' ? 'Free entry' : 'Tickets required' },
    { icon: MapPin, label: 'Location', value: event.location, caption: event.locationSub },
    ...(event.lineup.length > 0
      ? [{ icon: Mic2, label: 'Line-up', value: `${event.lineup.length} artist${event.lineup.length === 1 ? '' : 's'}`, caption: event.lineup[0]?.role ?? '' }]
      : []),
  ]

  // Venue name + full address geocodes far more reliably than either alone
  // (a bare street address can match the wrong building; the venue name
  // alone can be ambiguous across cities) — this is what actually points
  // the embed and the "Open in Google Maps" link at the right place.
  const mapQuery = [event.location, event.address].filter(Boolean).join(', ')

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-6 sm:px-8">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        {event.breadcrumb.map((crumb, i, arr) => (
          <span key={crumb} className="flex items-center gap-1.5">
            {i === arr.length - 1 ? (
              <span className="text-foreground">{crumb}</span>
            ) : (
              <Link to="/explore" className="hover:text-foreground">
                {crumb}
              </Link>
            )}
            {i < arr.length - 1 && <span>›</span>}
          </span>
        ))}
      </nav>

      {/* Hero */}
      <div className="relative mt-4 overflow-hidden rounded-2xl">
        <FadeImage
          src={event.image}
          alt={event.title}
          containerClassName="aspect-video w-full sm:aspect-21/9"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

        <Badge className={cn('absolute top-4 left-4', event.isPromoted ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-700')}>
          {event.isPromoted && '★ '}
          {event.badgeLabel}
        </Badge>

        <div className="absolute top-4 right-4 flex gap-2">
          <button
            type="button"
            aria-label={isSaved ? 'Remove from saved events' : 'Save event'}
            aria-pressed={isSaved}
            onClick={() => toggle(event.eventId, isSaved)}
            className="flex size-9 items-center justify-center rounded-lg border border-white/80 bg-white text-neutral-900 hover:bg-white/90"
          >
            <Heart className={isSaved ? 'size-4 fill-current text-amber-500' : 'size-4'} />
          </button>
          <button
            type="button"
            aria-label="Share event"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href)
              toast.success('Link copied')
            }}
            className="flex size-9 items-center justify-center rounded-lg bg-foreground text-background hover:bg-foreground/90"
          >
            <ArrowUpRight className="size-4" />
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <h1 className="text-3xl font-bold sm:text-4xl">{event.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/80">
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" /> {event.dateLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" /> {event.venue}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Main column */}
        <div className="flex flex-col gap-8 lg:col-span-2">
          <div className={cn('grid grid-cols-2 gap-3', infoStrip.length === 3 && 'sm:grid-cols-3')}>
            {infoStrip.map(item => (
              <Card key={item.label} className="gap-1 p-4">
                <span className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  <item.icon className="size-3.5" /> {item.label}
                </span>
                <p className="text-sm font-semibold text-foreground">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.caption}</p>
              </Card>
            ))}
          </div>

          {event.tags.length > 0 && (
            <div className="-mt-2 flex flex-wrap gap-2">
              {event.tags.map(tag => (
                <Badge key={tag} variant="secondary" className="rounded-full px-3 py-1 text-xs font-medium text-foreground">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold text-foreground">About this event</h2>
            <div className="mt-3 flex flex-col gap-3 text-sm text-muted-foreground">
              {event.description.split('\n\n').map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </div>

          {event.lineup.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-foreground">Line-up</h2>
              <div className="mt-3 flex flex-col divide-y divide-border">
                {event.lineup.map(member => (
                  <div key={member._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <Avatar className="size-11">
                      <AvatarImage src={member.imageUrl} alt={member.name} />
                      <AvatarFallback className="bg-muted text-sm text-foreground">
                        {initialsFromName(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{member.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{member.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold text-foreground">Where it&apos;s happening</h2>
            <div className="relative mt-3 overflow-hidden rounded-xl border border-border">
              <iframe
                title={`Map showing ${event.venue}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`}
                className="aspect-video w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <Card className="absolute bottom-4 left-4 max-w-xs gap-1 p-4">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <MapPin className="size-4 text-brand-green" /> {event.location}
                </p>
                <p className="text-xs text-muted-foreground">{event.address}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 flex items-center gap-1 text-xs font-medium text-brand-green hover:underline"
                >
                  Open in Google Maps <ArrowUpRight className="size-3" />
                </a>
              </Card>
            </div>
          </div>

          <div className="border-t border-border pt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">Organizer</h2>
              {apiEvent && <ReportEventDialog eventId={apiEvent._id} organizerName={event.organizer.name} />}
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-muted/50 p-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-foreground text-sm font-semibold text-background">
                {event.organizer.initials}
              </div>
              <div>
                <p className="flex items-center gap-1 text-sm font-semibold text-foreground">
                  {event.organizer.name}
                  {event.organizer.verified && <span className="text-brand-green">✓</span>}
                </p>
                <p className="text-xs text-muted-foreground">{event.organizer.verified ? 'Verified organizer' : 'Organizer'}</p>
              </div>
            </div>
          </div>

          {event.goodToKnow.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-foreground">Good to know</h2>
              <ul className="mt-3 flex flex-col gap-2.5">
                {event.goodToKnow.map(item => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-brand-green/10 text-[10px] text-brand-green">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sticky ticket selector */}
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-20">
            <TicketSelector
              tiers={event.ticketTiers}
              event={{
                eventId: event.eventId,
                slug: event.slug,
                title: event.title,
                image: event.image,
                dateLabel: event.dateLabel,
                venue: event.venue,
                capacity: event.capacity,
                reservationsCount: event.reservationsCount,
              }}
            />
          </div>
        </div>
      </div>

      <div className="mt-14 border-t border-border pt-10">
        <h2 className="text-xl font-bold text-foreground">You might also like</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {relatedEvents.length > 0
            ? relatedEvents.map(related => <EventCard key={related.slug} event={related} />)
            : Array.from({ length: 3 }).map((_, i) => <EventCardSkeleton key={i} />)}
        </div>
      </div>
    </div>
  )
}
