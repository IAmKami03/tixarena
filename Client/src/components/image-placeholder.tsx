import { ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Stand-in for every real image slot on this page (event photos, category
 * photos, phone mockups, avatars, etc). Swap these for real <img>/asset
 * usage once you have the actual files — every instance uses this one
 * component, so it's a single find-and-replace away.
 */
export function ImagePlaceholder({ label, className }: { label?: string; className?: string }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 bg-muted text-muted-foreground',
        className
      )}
    >
      <ImageIcon className="size-6 opacity-50" />
      {label && <span className="text-xs opacity-60">{label}</span>}
    </div>
  )
}
