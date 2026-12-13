import { useNavigate } from 'react-router'
import { Ticket, Sparkles } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { cn } from '@/lib/utils'
import { useEventDraft } from '@/features/organizer-events/use-event-draft'
import { useWizardEventId, wizardStepPath } from '@/features/organizer-events/wizard-paths'

export default function TypeStep() {
  const { eventId, isNew } = useWizardEventId()
  const navigate = useNavigate()
  const { draft, setDraft } = useEventDraft(eventId)

  const handleContinue = () => {
    if (!draft.type) return
    navigate(wizardStepPath(isNew, eventId, 'basic'))
  }

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 1 of 6</p>
      <h2 className="mt-1 text-xl font-bold text-foreground">What kind of events ?</h2>
      <p className="mt-1 text-sm text-muted-foreground">This shapes the rest of the set up so pick carefully</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setDraft({ type: 'paid' })}
          className={cn(
            'rounded-xl border p-5 text-left transition-colors',
            draft.type === 'paid' ? 'border-brand-green bg-brand-mint' : 'border-border hover:border-brand-green/50'
          )}
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
            <Ticket className="size-4" />
          </span>
          <p className="mt-3 font-semibold text-foreground">Paid event</p>
          <p className="mt-1 text-sm text-muted-foreground">Sell tickets in one or more types. Eventra takes 5% per ticket</p>
        </button>

        <button
          type="button"
          onClick={() => setDraft({ type: 'free' })}
          className={cn(
            'rounded-xl border p-5 text-left transition-colors',
            draft.type === 'free' ? 'border-brand-green bg-brand-mint' : 'border-border hover:border-brand-green/50'
          )}
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-foreground text-background">
            <Sparkles className="size-4" />
          </span>
          <p className="mt-3 font-semibold text-foreground">Free Event</p>
          <p className="mt-1 text-sm text-muted-foreground">Collect RSVPs with a QR ticket. No fees, no payment</p>
        </button>
      </div>

      <div className="mt-6 flex justify-end">
        <ActionBtn
          text="Continue →"
          onClick={handleContinue}
          disabled={!draft.type}
          classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </div>
    </>
  )
}
