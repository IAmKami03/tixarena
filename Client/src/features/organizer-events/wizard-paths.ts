import { useParams } from 'react-router'

// Internal localStorage/draft key for an event that hasn't been created on
// the server yet. Never appears in the URL — see wizardStepPath below —
// this only exists so useEventDraft() has a stable key to read/write
// before a real Mongo _id exists.
export const NEW_EVENT_DRAFT_KEY = 'new'

/**
 * The create and edit wizards render the exact same layout + six step
 * components, but live under two different route trees so a brand-new
 * event never has to fake an id in the URL:
 *   - /organizer/events/create/:step   (no id — nothing exists yet)
 *   - /organizer/event/:eventId/:step  (real id — editing a draft/rejected event)
 *
 * This hook is how every step figures out which tree it's under and what
 * key to use for the local draft, without caring about the URL shape
 * itself.
 */
export function useWizardEventId() {
  const { eventId: paramEventId } = useParams<{ eventId?: string }>()
  const isNew = !paramEventId
  const eventId = paramEventId ?? NEW_EVENT_DRAFT_KEY
  return { eventId, isNew }
}

/** Builds the URL for a given wizard step, honoring which tree we're in. */
export function wizardStepPath(isNew: boolean, eventId: string, step: string) {
  return isNew ? `/organizer/events/create/${step}` : `/organizer/event/${eventId}/${step}`
}
