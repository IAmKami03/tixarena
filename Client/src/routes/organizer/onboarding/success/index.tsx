import { Check } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router'
import { Logo } from '@/components/logo'
import { useCurrentUser } from '@/features/auth/use-auth'

/**
 * Standalone — not nested under onboarding/layout.tsx — because the Figma
 * drops the step sidebar entirely here, just the plain top bar.
 */
export default function OnboardingSuccess() {
  const navigate = useNavigate()
  const { user, isLoading, isAuthenticated } = useCurrentUser()

  if (!isLoading && !isAuthenticated) {
    return <Navigate to="/organizer/auth/login" replace />
  }

  if (!isLoading && user?.organizerProfile?.approvalStatus === 'draft') {
    // Landed here without actually submitting — send them back to finish.
    return <Navigate to="/organizer/onboarding/organization" replace />
  }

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

      <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-brand-mint">
          <div className="flex size-11 items-center justify-center rounded-full bg-brand-green">
            <Check className="size-6 text-white" />
          </div>
        </div>

        <h1 className="mt-6 text-2xl font-bold text-foreground">You're all set!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your organizer account is created and your details are under review. Start creating events now, free events
          can go live immediately, and paid events unlock once you're verified.
        </p>

        <button
          type="button"
          onClick={() => navigate('/organizer/events')}
          className="mt-6 flex h-11 items-center gap-2 rounded-lg bg-brand-green px-5 text-sm font-medium text-white hover:bg-brand-green/90"
        >
          Go to dashboard →
        </button>
      </div>
    </div>
  )
}
