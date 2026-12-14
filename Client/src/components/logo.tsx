import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { SITE_NAME } from '@/components/seo'

/**
 * The TixArena sparkle: a four-point flash in the accent pink with a small
 * violet glint. Used alone as the app icon / favicon, and as the "x" in the
 * wordmark. `mono` paints both shapes in currentColor (for watermarks).
 */
export function BrandMark({ className, mono = false }: { className?: string; mono?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn('shrink-0', className)}>
      <path
        d="M32 4C34 24 40 30 60 32C40 34 34 40 32 60C30 40 24 34 4 32C24 30 30 24 32 4Z"
        className={mono ? 'fill-current' : 'fill-brand-accent'}
      />
      <path
        d="M50 8C51 13 52 14 56 15C52 16 51 17 50 22C49 17 48 16 44 15C48 14 49 13 50 8Z"
        className={mono ? 'fill-current' : 'fill-brand'}
      />
    </svg>
  )
}

/**
 * "Ti✦Arena": the sparkle stands in for the x. Screen readers get the plain
 * name; the visual lockup is hidden from them.
 */
export function Wordmark({ className, mono = false }: { className?: string; mono?: boolean }) {
  return (
    <span className={cn('inline-flex items-center font-logo font-extrabold tracking-tight', className)}>
      <span className="sr-only">{SITE_NAME}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        Ti
        <BrandMark mono={mono} className="mx-[0.02em] size-[0.95em]" />
        Arena
      </span>
    </span>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center text-2xl text-foreground', className)}>
      <Wordmark />
    </Link>
  )
}
