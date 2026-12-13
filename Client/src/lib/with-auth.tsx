import type { ComponentType } from 'react'
import { Loader2 } from 'lucide-react'
import { Navigate, useLocation } from 'react-router'
import { useCurrentUser } from '@/features/auth/use-auth'

/**
 * Gates a single page component behind login — wrap it in the route's
 * `lazy` loader: `Component: withAuth(Component)`. Deliberately a
 * component wrapper, not a pathless parent route in routes/index.tsx —
 * every route there is a flat, one-level sibling ({ path, handle, lazy }),
 * and nesting a few of them under an extra wrapping route to gate them
 * broke that shape for no real benefit. This keeps each protected route
 * looking exactly like every other route; the only difference is one extra
 * call in its lazy loader.
 *
 * Used for attendee-only pages (My Tickets, Saved Events, Account) — before
 * this existed, MainLayout had no auth check at all, so an unauthenticated
 * visitor hitting one of these URLs directly just saw a broken/empty page
 * instead of being sent to log in.
 *
 * Organizer routes have their own equivalent guard already — see
 * routes/organizer/layout.tsx, which checks role too, not just logged-in.
 * Checkout and /track-tickets are deliberately NOT wrapped: guest checkout
 * and guest ticket lookup are supported by design.
 */
export function withAuth<P extends object>(Component: ComponentType<P>) {
  return function AuthGuarded(props: P) {
    const { isLoading, isAuthenticated } = useCurrentUser()
    const location = useLocation()

    if (isLoading) {
      return (
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )
    }

    if (!isAuthenticated) {
      const redirect = encodeURIComponent(`${location.pathname}${location.search}`)
      return <Navigate to={`/auth/login?redirect=${redirect}`} replace />
    }

    return <Component {...props} />
  }
}
