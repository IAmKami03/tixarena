import { Loader2 } from 'lucide-react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import { Logo } from '@/components/logo'
import { useCurrentUser } from '@/features/auth/use-auth'
import { cn } from '@/lib/utils'

const STEPS = [
  { path: 'organization', number: 1, title: 'Organization', subtitle: 'Who are you' },
  { path: 'bank', number: 2, title: 'Bank account', subtitle: 'Get paid' },
  { path: 'verification', number: 3, title: 'Verification', subtitle: 'Legal documents' },
  { path: 'review', number: 4, title: 'Review', subtitle: 'Submit for approval' },
] as const

/**
 * Shell for the 3-step organizer onboarding wizard. Every step page saves
 * straight to the server as the person fills it in (see
 * useSaveOrganizerProfile), so this shell doesn't hold any wizard state
 * itself — it just shows where you are and lets you leave and come back.
 *
 * Deliberately its own top-level route (not nested inside the dashboard
 * layout) since the Figma shows a completely different shell here — no
 * dashboard sidebar/navbar, just this step indicator.
 */
export default function OrganizerOnboardingLayout() {
  const { user, isLoading, isAuthenticated } = useCurrentUser()
  const location = useLocation()
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/organizer/auth/login" replace />
  }

  if (user?.role !== 'organizer') {
    return <Navigate to="/" replace />
  }

  // Already reviewed with payouts sorted — nothing left to fill in here.
  // (Someone who's approved but skipped the bank step can still come back
  // through here via the dashboard's "Add bank details" banner.)
  const status = user.organizerProfile?.approvalStatus
  if ((status === 'pending' || status === 'approved') && user.organizerProfile?.isPayoutReady) {
    return <Navigate to="/organizer/events" replace />
  }

  const activeIndex = STEPS.findIndex(step => location.pathname.endsWith(step.path))

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <Logo />
        <button
          type="button"
          onClick={() => navigate('/organizer/events')}
          className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          Save & exit
        </button>
      </header>

      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-10 md:flex-row">
        <ol className="flex shrink-0 flex-col md:w-56">
          {STEPS.map((step, index) => {
            const isActive = index === activeIndex
            const isConnectorVisible = index < STEPS.length - 1

            return (
              <li key={step.path} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
                      isActive ? 'bg-brand-green text-white' : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {step.number}
                  </div>
                  {isConnectorVisible && <div className="my-1 h-full w-px flex-1 bg-border" />}
                </div>
                <div className={cn('mb-6 flex-1 rounded-lg px-3 py-2', isActive && 'bg-brand-mint')}>
                  <p className={cn('text-sm font-semibold', isActive ? 'text-brand-green' : 'text-foreground')}>{step.title}</p>
                  <p className="text-xs text-muted-foreground">{step.subtitle}</p>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="w-full max-w-xl">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
