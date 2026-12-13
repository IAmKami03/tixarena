import { useCallback, useEffect, useState } from 'react'
import { useMyEvent, useTicketTypes } from '@/features/organizer-events/use-organizer-events'
import type { ApiMyEvent, ApiTicketType } from '@/features/organizer-events/types'

export interface DraftTicketType {
  // A real Mongo _id once this row exists on the server (only possible when
  // editing an already-created event); a local "new-N" id otherwise. This is
  // what the final submit uses to decide create vs. update vs. delete — see
  // review-step.tsx.
  id: string
  isExisting: boolean
  name: string
  price: string
  quantity: string
  purchaseLimitPerPerson: string
}

export interface DraftAct {
  // Stable React key only — never sent to the server (see review-step.tsx,
  // which maps this shape down to { name, role, imageUrl }).
  id: string
  name: string
  role: string
  imageUrl: string
}

export interface EventDraft {
  type?: 'free' | 'paid'
  title: string
  description: string
  categoryId: string
  categoryName: string
  coverImage: string
  isOnline: boolean
  venueName: string
  venueAddress: string
  venueCity: string
  venueState: string
  onlinePlatform: string
  onlineJoinLink: string
  date: string
  startTime: string
  endTime: string
  limitCapacity: boolean
  capacity: string
  lineupOn: boolean
  acts: DraftAct[]
  galleryOn: boolean
  gallery: string[]
  ageOn: boolean
  agePolicy: string
  refundOn: boolean
  refundType: 'no-refunds' | 'refund-until-days-before'
  tags: string[]
  ticketTypes: DraftTicketType[]
}

const EMPTY_DRAFT: EventDraft = {
  type: undefined,
  title: '',
  description: '',
  categoryId: '',
  categoryName: '',
  coverImage: '',
  isOnline: false,
  venueName: '',
  venueAddress: '',
  venueCity: '',
  venueState: '',
  onlinePlatform: '',
  onlineJoinLink: '',
  date: '',
  startTime: '',
  endTime: '',
  limitCapacity: false,
  capacity: '',
  lineupOn: false,
  acts: [],
  galleryOn: false,
  gallery: [],
  ageOn: false,
  agePolicy: 'All Ages',
  refundOn: false,
  refundType: 'no-refunds',
  tags: [],
  ticketTypes: [],
}

const KEY_PREFIX = 'eventra:event-draft:'
const draftKey = (eventId: string) => `${KEY_PREFIX}${eventId}`

function readLocalDraft(eventId: string): EventDraft | null {
  try {
    const raw = localStorage.getItem(draftKey(eventId))
    if (!raw) return null
    // Merged against EMPTY_DRAFT rather than trusting the parsed JSON
    // outright — a draft saved before a field existed (venueCity and
    // venueState are the field that broke, but this has grown several
    // times over the wizard's life and will again) has that key simply
    // missing, and `as EventDraft` doesn't actually make it exist. A
    // step reading `draft.someNewField.trim()` on `undefined` crashed the
    // whole wizard for anyone with an in-progress draft from before that
    // field was added. Merging here means new fields always come back as
    // their real default, not `undefined`, no matter how old the stored
    // draft is.
    return { ...EMPTY_DRAFT, ...(JSON.parse(raw) as Partial<EventDraft>) }
  } catch {
    // Corrupted entry (manual edit, storage quota weirdness, etc.) — treat
    // as absent rather than crash the wizard.
    return null
  }
}

function toDateInputValue(iso?: string) {
  return iso ? new Date(iso).toISOString().slice(0, 10) : ''
}
function toTimeInputValue(iso?: string) {
  return iso ? new Date(iso).toISOString().slice(11, 16) : ''
}

function mapServerEventToDraft(event: ApiMyEvent, ticketTypes: ApiTicketType[]): EventDraft {
  return {
    type: event.type,
    title: event.title ?? '',
    description: event.description ?? '',
    categoryId: event.category?._id ?? '',
    categoryName: event.category?.name ?? '',
    coverImage: event.coverImage ?? '',
    isOnline: event.isOnline,
    venueName: event.venue?.name ?? '',
    venueAddress: event.venue?.address ?? '',
    venueCity: event.venue?.city ?? '',
    venueState: event.venue?.state ?? '',
    onlinePlatform: event.onlinePlatform ?? '',
    onlineJoinLink: event.onlineJoinLink ?? '',
    date: toDateInputValue(event.startDate),
    startTime: toTimeInputValue(event.startDate),
    endTime: toTimeInputValue(event.endDate),
    limitCapacity: typeof event.capacity === 'number',
    capacity: event.capacity ? String(event.capacity) : '',
    lineupOn: event.lineup.length > 0,
    acts:
      event.lineup.length > 0
        ? event.lineup.map((a, i) => ({ id: `existing-${i}`, name: a.name, role: a.role ?? '', imageUrl: a.imageUrl ?? '' }))
        : [],
    galleryOn: event.gallery.length > 0,
    gallery: event.gallery,
    ageOn: Boolean(event.agePolicy),
    agePolicy: event.agePolicy ?? 'All Ages',
    refundOn: Boolean(event.refundPolicy),
    refundType: event.refundPolicy?.type ?? 'no-refunds',
    tags: event.tags ?? [],
    ticketTypes: ticketTypes.map(tt => ({
      id: tt._id,
      isExisting: true,
      name: tt.name,
      price: String(tt.price),
      quantity: String(tt.quantity),
      purchaseLimitPerPerson: String(tt.purchaseLimitPerPerson),
    })),
  }
}

/**
 * Local-first wizard state — every field lives in localStorage as soon as
 * it's typed, and nothing hits the server until the Review step's final
 * submit (see review-step.tsx). The only server round-trip anywhere else
 * in the wizard is a ONE-TIME seed when starting to edit an event that
 * already exists (a draft/rejected event from the Events list) and no
 * local session for it exists yet — after that single load, editing stays
 * entirely local, same as a brand-new event.
 */
export function useEventDraft(eventId: string) {
  const isNew = eventId === 'new'
  const [draft, setDraftState] = useState<EventDraft | null>(() => readLocalDraft(eventId) ?? (isNew ? EMPTY_DRAFT : null))
  const [hasLocalDraft] = useState(() => readLocalDraft(eventId) !== null)

  // Only fetches when editing an existing event AND no local session for
  // it has been started yet — never for a brand-new event, and never once
  // a local draft already exists (that would overwrite in-progress edits
  // with stale server data, the exact anti-pattern this whole rework
  // exists to avoid).
  const shouldFetch = !isNew && !hasLocalDraft
  const { data: serverEvent, isLoading: isEventLoading } = useMyEvent(shouldFetch ? eventId : undefined)
  const { data: serverTicketTypes, isLoading: isTicketTypesLoading } = useTicketTypes(
    shouldFetch && serverEvent?.type === 'paid' ? eventId : undefined
  )

  // Seed once from the server, during render rather than in a syncing
  // effect. Waits for ticket types too when the event is paid.
  const [seededDraft, setSeededDraft] = useState<EventDraft | null>(null)
  if (!draft && shouldFetch && serverEvent && (serverEvent.type !== 'paid' || serverTicketTypes)) {
    const seeded = mapServerEventToDraft(serverEvent, serverTicketTypes ?? [])
    setDraftState(seeded)
    setSeededDraft(seeded)
  }

  // Persist that seed so a refresh resumes this session. Runs once per
  // seed (seededDraft never changes again), so it can't resurrect a draft
  // after clearDraft().
  useEffect(() => {
    if (!seededDraft) return
    try {
      localStorage.setItem(draftKey(eventId), JSON.stringify(seededDraft))
    } catch {
      // Storage full/unavailable — the session still works from state.
    }
  }, [seededDraft, eventId])

  const setDraft = useCallback(
    (patch: Partial<EventDraft>) => {
      setDraftState(prev => {
        const next = { ...(prev ?? EMPTY_DRAFT), ...patch }
        try {
          localStorage.setItem(draftKey(eventId), JSON.stringify(next))
        } catch {
          // Storage full/unavailable — the wizard still works for this
          // session via React state, it just won't survive a refresh.
        }
        return next
      })
    },
    [eventId]
  )

  const clearDraft = useCallback(() => {
    localStorage.removeItem(draftKey(eventId))
  }, [eventId])

  const isLoading = !draft && (isNew ? false : shouldFetch ? isEventLoading || (serverEvent?.type === 'paid' && isTicketTypesLoading) : true)

  return { draft: draft ?? EMPTY_DRAFT, setDraft, clearDraft, isLoading }
}
