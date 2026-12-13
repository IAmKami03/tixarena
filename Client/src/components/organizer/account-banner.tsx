import { Link } from 'react-router'
import { X } from 'lucide-react'
import type { OrganizerProfile } from '@/features/auth/api'
import { cn } from '@/lib/utils'

/**
 * The dismissible banner shown at the top of most /organizer pages — one
 * of two states depending on organizerProfile.approvalStatus, or nothing
 * at all once both approval and payout setup are done. See
 * getOrganizerOverview / upsertOrganizerProfile on the server for where
 * approvalStatus and isPayoutReady actually get set.
 *
 * Icons are custom SVGs from /public (time.svg, bank.svg) rather than
 * lucide — plain <img> tags, so unlike lucide's icons they won't pick up
 * text-brand-green via currentColor; recolor the SVG file itself if it
 * needs to match.
 */
export function AccountBanner({ profile, onDismiss }: { profile: OrganizerProfile | undefined; onDismiss: () => void }) {
  if (!profile) return null

  let content: {
    iconSrc: string
    headline: string
    message: string
    tag: string
    tagClassName: string
    actionLabel: string
    actionTo: string
  } | null = null

  if (profile.approvalStatus === 'pending') {
    content = {
      iconSrc: '/time.svg',
      headline: 'Your account is under review',
      message: 'We usually approve within a day. Free events can go live now, paid events unlock once verified.',
      tag: 'PENDING',
      tagClassName: 'bg-amber-100 text-amber-700',
      actionLabel: 'View status',
      actionTo: '/organizer/settings',
    }
  } else if (profile.approvalStatus === 'approved' && !profile.isPayoutReady) {
    content = {
      iconSrc: '/bank.svg',
      headline: 'Finish setting up your account',
      message: 'Add your bank details to publish paid events and receive payouts. Free events can go live without it.',
      tag: 'UNVERIFIED',
      tagClassName: 'bg-amber-100 text-amber-700',
      actionLabel: 'Add bank details',
      actionTo: '/organizer/onboarding/bank',
    }
  }

  if (!content) return null

  return (
    <div className="mb-6 flex items-start justify-between gap-4 rounded-xl bg-brand-mint p-4">
      <div className="flex items-start gap-3">
        <img src={content.iconSrc} alt="" className="mt-0.5  w-[55px]h-[55px] shrink-0" />
        <div>
          <p className="text-sm font-semibold text-brand-green">
            {content.headline}{' '}
            <span className={cn('ml-1 rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide', content.tagClassName)}>
              {content.tag}
            </span>
          </p>
          <p className="mt-0.5 text-sm text-brand-green/80">{content.message}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Link
          to={content.actionTo}
          className="flex h-9 shrink-0 items-center rounded-lg bg-foreground px-3.5 text-sm font-medium text-background"
        >
          {content.actionLabel}
        </Link>
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="text-brand-green/60 hover:text-brand-green">
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}
