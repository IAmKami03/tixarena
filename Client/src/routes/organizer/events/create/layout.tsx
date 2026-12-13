import { Outlet, useLocation, useNavigate } from 'react-router'
import { cn } from '@/lib/utils'
import { useEventDraft } from '@/features/organizer-events/use-event-draft'
import { useWizardEventId, wizardStepPath } from '@/features/organizer-events/wizard-paths'

const STEPS = [
  { path: 'type', number: 1, title: 'Type', subtitle: 'Free or paid' },
  { path: 'basic', number: 2, title: 'Basic', subtitle: 'Name & details' },
  { path: 'location', number: 3, title: 'Location', subtitle: 'Venue or online' },
  { path: 'tickets', number: 4, title: 'RSVP', subtitle: 'What to sell', paidTitle: 'Tickets' },
  { path: 'details', number: 5, title: 'Details', subtitle: 'Optional extras' },
  { path: 'review', number: 6, title: 'Review', subtitle: 'Publish' },
] as const

/**
 * Shell for the event create/edit wizard — nested inside the normal
 * organizer dashboard layout (sidebar + top bar), not a standalone shell
 * like the onboarding wizard. Rendered from two different route trees
 * (see routes/index.tsx and wizard-paths.ts):
 *   - /organizer/events/create/*   — brand-new event, no id yet
 *   - /organizer/event/:eventId/*  — resuming a draft/fixing a rejected one
 * Same six steps either way; useWizardEventId() is what tells this
 * component (and every step under it) which tree it's in.
 *
 * Step 4's sidebar label reads "RSVP" for free events per the Figma, and
 * "Tickets" for paid ones (see paidTitle below) — the two flows share
 * every other step, they just diverge on what "what to sell" means.
 */
export default function CreateEventLayout() {
  const { eventId, isNew } = useWizardEventId()
  const navigate = useNavigate()
  const location = useLocation()
  // Each step is its own static route segment (.../type, .../basic, etc.)
  // rather than a :step param, so the active step is read off the
  // pathname directly instead of useParams().
  const step = location.pathname.split('/').pop()

  const { draft } = useEventDraft(eventId)
  const activeIndex = STEPS.findIndex(s => s.path === step)

  // Every step's data lives in localStorage from the first keystroke (see
  // use-event-draft.ts) — there's no "nothing to jump to yet" state, so
  // step navigation is always available, in both the create and edit trees.
  const goToStep = (targetStep: string) => navigate(wizardStepPath(isNew, eventId, targetStep))

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Manage · Events</p>
      <div className="mt-1 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{isNew ? 'Create event' : 'Edit event'}</h1>
        <button
          type="button"
          onClick={() => navigate('/organizer/events')}
          className="text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          Save & Exit
        </button>
      </div>

      <div className="mt-8 flex flex-col gap-10 md:flex-row">
        <ol className="flex shrink-0 flex-col md:w-56">
          {STEPS.map((s, index) => {
            const isActive = index === activeIndex
            const isConnectorVisible = index < STEPS.length - 1
            const label = s.path === 'tickets' && draft.type === 'paid' ? s.paidTitle : s.title

            return (
              <li key={s.path} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => goToStep(s.path)}
                    className={cn(
                      'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-sm font-semibold',
                      isActive ? 'bg-brand-green text-white' : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {s.number}
                  </button>
                  {isConnectorVisible && <div className="my-1 h-full w-px flex-1 bg-border" />}
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(s.path)}
                  className={cn('mb-6 flex-1 cursor-pointer rounded-lg px-3 py-2 text-left', isActive && 'bg-brand-mint')}
                >
                  <p className={cn('text-sm font-semibold', isActive ? 'text-brand-green' : 'text-foreground')}>{label}</p>
                  <p className="text-xs text-muted-foreground">{s.subtitle}</p>
                </button>
              </li>
            )
          })}
        </ol>

        <div key={location.pathname} className="w-full max-w-xl">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
