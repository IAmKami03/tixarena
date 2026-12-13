import { Link } from 'react-router'
import { Info, X } from 'lucide-react'

/**
 * The Payouts page's own "action needed" banner — distinct from
 * AccountBanner because it's specifically about bank setup, and can be
 * shown alongside AccountBanner's pending-review state (an organizer can
 * be both under review AND missing bank details at the same time).
 */
export function SetupPayoutsBanner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4 rounded-xl bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 size-4 shrink-0 text-amber-700" />
        <div>
          <p className="text-sm font-medium text-amber-900">
            Set up payouts <span className="ml-1 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-amber-800 uppercase">Action needed</span>
          </p>
          <p className="mt-0.5 text-sm text-amber-800/80">
            Add and verify your own bank account to receive payouts. Your earnings are held safely until you set up.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Link
          to="/organizer/settings"
          className="flex h-9 shrink-0 items-center rounded-lg bg-foreground px-3.5 text-sm font-medium text-background"
        >
          View status
        </Link>
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="text-amber-700/60 hover:text-amber-700">
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}
