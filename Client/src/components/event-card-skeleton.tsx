import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function EventCardSkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn('overflow-hidden py-0 gap-0', className)}>
      <div className="aspect-4/3 w-full animate-pulse bg-muted" />
      <div className="flex flex-col gap-2 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-5 w-1/4 animate-pulse rounded bg-muted" />
      </div>
    </Card>
  )
}

export function CategoryCardSkeleton() {
  return <div className="aspect-4/3 w-full animate-pulse rounded-xl bg-muted" />
}

export function SpotlightSkeleton() {
  return (
    <Card className="flex-row overflow-hidden gap-0 py-0">
      <div className="aspect-4/3 w-2/5 shrink-0 animate-pulse bg-muted" />
      <div className="flex flex-1 flex-col justify-center gap-2 p-5">
        <div className="h-3 w-1/4 animate-pulse rounded bg-muted" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    </Card>
  )
}
