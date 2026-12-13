import { Link } from 'react-router'
import { X } from 'lucide-react'
import type { OrganizerProfile } from '@/features/auth/api'
import { cn } from '@/lib/utils'

/**
 * The dismissible banner at the top of Overview — shows one of two states
 * depending on organizerProfile.approvalStatus, or nothing at all once
 * both approval and payout setup are done. See getOrganizerOverview /
 * upsertOrganizerProfile on the server for where approvalStatus and
 * isPayoutReady actually get set.
 */
export function AccountBanner({ profile, onDismiss }: { profile: OrganizerProfile | undefined; onDismiss: () => void }) {
  if (!profile) return null

  let content: { message: string; tag: string; tagClassName: string; action?: React.ReactNode } | null = null

  if (profile.approvalStatus === 'pending') {
    content = {
      message: 'We usually approve within a day. Free events can go live now, paid events unlock once verified.',
      tag: 'PENDING',
      tagClassName: 'bg-amber-100 text-amber-700',
    }
  } else if (profile.approvalStatus === 'approved' && !profile.isPayoutReady) {
    content = {
      message: 'Add your bank details to publish paid events and receive payouts. Free events can go live without it.',
      tag: 'UNVERIFIED',
      tagClassName: 'bg-amber-100 text-amber-700',
      action: (
        <Link
          to="/organizer/onboarding/bank"
          className="flex h-9 shrink-0 items-center rounded-lg bg-foreground px-3.5 text-sm font-medium text-background"
        >
          Add bank details
        </Link>
      ),
    }
  }

  if (!content) return null

  return (
    <div className="mb-6 flex items-start justify-between gap-4 rounded-xl bg-brand-mint p-4">
      <div className="flex items-start gap-3">
        <span className={cn('mt-0.5 shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold tracking-wide', content.tagClassName)}>
          {content.tag}
        </span>
        <p className="text-sm text-brand-green">
          {profile.approvalStatus === 'pending' ? 'Your account is under review.' : 'Finish setting up your account.'}{' '}
          <span className="text-brand-green/80">{content.message}</span>
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {content.action}
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="text-brand-green/60 hover:text-brand-green">
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}
