import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * A plain <img> that fades in once it's actually loaded, instead of
 * popping in abruptly (or leaving a flash of empty space) the instant the
 * browser finishes fetching it. Renders a muted placeholder block behind
 * it the whole time, so there's no layout shift either.
 *
 * The `complete` check on mount is load-bearing, not decoration: when an
 * image is already in the browser's cache (a repeat visit, or the same
 * cover image appearing in two cards on the same page), the browser can
 * finish loading it before React finishes attaching the `onLoad` handler
 * — the image is genuinely loaded, but nothing ever tells this component
 * that, so it sits at opacity-0 forever. That's exactly the "some cover
 * images just never show up" bug — cached/instant images lost the race,
 * slow ones didn't. Checking `.complete` right after mount catches the
 * ones that already finished before `onLoad` could fire.
 */
export function FadeImage({ className, containerClassName, alt, ...props }: React.ComponentProps<'img'> & { containerClassName?: string }) {
  const [loaded, setLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true)
  }, [props.src])

  return (
    <span className={cn('relative block overflow-hidden bg-muted', containerClassName)}>
      <img
        ref={imgRef}
        alt={alt}
        className={cn('transition-opacity duration-500 ease-out', loaded ? 'opacity-100' : 'opacity-0', className)}
        onLoad={() => setLoaded(true)}
        {...props}
      />
    </span>
  )
}
