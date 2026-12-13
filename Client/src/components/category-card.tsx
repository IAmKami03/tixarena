import { Link } from 'react-router'
import { ImagePlaceholder } from '@/components/image-placeholder'

export function CategoryCard({
  name,
  image,
  eventCount,
  href = '/explore',
}: {
  name: string
  image?: string
  eventCount: number
  href?: string
}) {
  return (
    <Link to={href} className="group relative aspect-4/3 overflow-hidden rounded-xl">
      {image ? (
        <img
          src={image}
          alt={name}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <ImagePlaceholder className="absolute inset-0 h-full w-full" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="text-base font-semibold text-white">{name}</p>
        <p className="text-xs text-white/70">
          {eventCount} {eventCount === 1 ? 'event' : 'events'}
        </p>
      </div>
    </Link>
  )
}
