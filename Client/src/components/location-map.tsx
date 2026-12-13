import { ArrowUpRight, MapPin } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface LocationMapProps {
  name: string
  address: string
  hours?: string
  mapQuery?: string // defaults to `${name}, ${address}` if omitted
  zoom?: number
  aspectClassName?: string // e.g. 'aspect-21/9' or 'aspect-video'
  cardClassName?: string // positioning, e.g. 'bottom-14 left-6'
  openLabel?: string // e.g. 'Open now' or 'Open in Google Maps'
  showOpenIcon?: boolean
  className?: string
}

export default function LocationMap({
  name,
  address,
  hours,
  mapQuery,
  zoom = 15,
  aspectClassName = 'aspect-21/9',
  cardClassName = 'bottom-14 left-6',
  openLabel = 'Open now',
  showOpenIcon = false,
  className,
}: LocationMapProps) {
  const query = mapQuery ?? `${name}, ${address}`
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`

  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-border', className)}>
      <iframe
        title={`Map showing ${name}`}
        src={embedSrc}
        className={cn('w-full', aspectClassName)}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />

      <Card className={cn('absolute max-w-xs gap-1 p-4', cardClassName)}>
        <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <MapPin className="size-4 text-brand-green" /> {name}
        </p>
        <p className="text-xs text-muted-foreground">{address}</p>
        {hours && <p className="text-xs text-muted-foreground">{hours}</p>}
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1 flex items-center gap-1 text-xs font-medium text-brand-green hover:underline"
        >
          {openLabel} {showOpenIcon && <ArrowUpRight className="size-3" />}
        </a>
      </Card>
    </div>
  )
}