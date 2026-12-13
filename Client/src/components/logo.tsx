import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { SITE_NAME } from '@/components/seo'

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn('flex items-center gap-1.5 text-2xl font-bold tracking-tight text-foreground', className)}
    >
      <img src="/logo.svg" alt="" aria-hidden="true" className="h-8 w-8" />
      {SITE_NAME}
    </Link>
  )
}
