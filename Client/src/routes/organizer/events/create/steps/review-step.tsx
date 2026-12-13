import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { useQueryClient } from '@tanstack/react-query'
import { Calendar, MapPin, Tag, Ticket, Type } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { organizerEventsApi } from '@/features/organizer-events/api'
import { useEventDraft } from '@/features/organizer-events/use-event-draft'
import { useWizardEventId, wizardStepPath } from '@/features/organizer-events/wizard-paths'
import { useCurrentUser } from '@/features/auth/use-auth'
import type { EventInput } from '@/features/organizer-events/types'

const dateTimeFormatter = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const nairaFormatter = new Intl.NumberFormat('en-NG')

export default function ReviewStep() {
  const { eventId, isNew } = useWizardEventId()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { draft, clearDraft } = useEventDraft(eventId)
  const { user } = useCurrentUser()
  const [pendingAction, setPendingAction] = useState<'draft' | 'submit' | null>(null)

  const startDate = draft.date && draft.startTime ? new Date(`${draft.date}T${draft.startTime}`).toISOString() : undefined
  const endDate = draft.date && draft.endTime ? new Date(`${draft.date}T${draft.endTime}`).toISOString() : undefined

  const whenLabel = startDate ? dateTimeFormatter.format(new Date(startDate)) : 'Date & time set in basics'
  const locationLabel = draft.isOnline
    ? `Online · ${draft.onlinePlatform || '—'}`
    : [draft.venueName, draft.venueCity].filter(Boolean).join(', ') || 'Physical Venue'
  const ticketTypesLabel = draft.type !== 'paid' || draft.ticketTypes.length === 0
    ? 'None added yet'
    : draft.ticketTypes.length === 1
      ? `${draft.ticketTypes[0].name} · ₦${nairaFormatter.format(Number(draft.ticketTypes[0].price) || 0)}`
      : `${draft.ticketTypes.length} type(s) · from ₦${nairaFormatter.format(Math.min(...draft.ticketTypes.map(t => Number(t.price) || 0)))}`

  // Paid events need an organizer who's been approved AND has bank details
  // on file before they're allowed to actually submit for admin review —
  // same gate the server enforces in submitEventForApproval, mirrored here
  // just to decide whether the button is worth showing at all. Free events
  // skip organizer approval entirely (see the server controller), so this
  // never applies to them.
  const canSubmit = draft.type === 'free' || (user?.organizerProfile?.approvalStatus === 'approved' && user?.organizerProfile?.isPayoutReady)

  /**
   * Everything up to this point has been local-only — this is the ONLY
   * place in the whole wizard that talks to the server for a new event
   * (or for edits to an existing one). See use-event-draft.ts for why:
   * every step just wrote to localStorage, no per-step save/PATCH calls.
   *
   * Shared by both buttons below — "Save as draft" and "Submit for
   * review"/"Publish" both need the event (and its ticket types, for paid
   * events) actually persisted first. They only diverge on the last step:
   * whether submitEventForApproval gets called afterward.
   */
  const persistToServer = async () => {
    const payload: EventInput = {
      type: draft.type,
      title: draft.title,
      description: draft.description,
      category: draft.categoryId,
      coverImage: draft.coverImage || undefined,
      isOnline: draft.isOnline,
      venue: draft.isOnline ? undefined : { name: draft.venueName, address: draft.venueAddress, city: draft.venueCity, state: draft.venueState || undefined },
      onlinePlatform: draft.isOnline ? draft.onlinePlatform : undefined,
      onlineJoinLink: draft.isOnline ? draft.onlineJoinLink : undefined,
      startDate,
      endDate,
      capacity: draft.type === 'free' && draft.limitCapacity ? Number(draft.capacity) : undefined,
      lineup: draft.lineupOn
        ? draft.acts
            .filter(a => a.name.trim())
            .map(a => ({ name: a.name.trim(), role: a.role.trim() || undefined, imageUrl: a.imageUrl || undefined }))
        : [],
      gallery: draft.galleryOn ? draft.gallery : [],
      agePolicy: draft.ageOn ? draft.agePolicy : undefined,
      refundPolicy: draft.type === 'paid' && draft.refundOn ? { type: draft.refundType, daysBefore: 3 } : undefined,
      tags: draft.tags,
    }

    const realId = isNew ? (await organizerEventsApi.create(payload)).data._id : eventId
    if (!isNew) await organizerEventsApi.update(realId, payload)

    if (draft.type === 'paid') {
      // Diffed against the server's current ticket types (not just the
      // draft's own isExisting flags) so a type removed here actually
      // gets deleted rather than silently left behind on the server.
      const currentServerTypes = isNew ? [] : (await organizerEventsApi.listTicketTypes(realId)).data
      const draftIds = new Set(draft.ticketTypes.filter(r => r.isExisting).map(r => r.id))
      await Promise.all(currentServerTypes.filter(t => !draftIds.has(t._id)).map(t => organizerEventsApi.deleteTicketType(realId, t._id)))

      await Promise.all(
        draft.ticketTypes.map(row => {
          const input = {
            name: row.name.trim(),
            price: Number(row.price),
            quantity: Number(row.quantity),
            purchaseLimitPerPerson: row.purchaseLimitPerPerson ? Number(row.purchaseLimitPerPerson) : 10,
          }
          return row.isExisting
            ? organizerEventsApi.updateTicketType(realId, row.id, input)
            : organizerEventsApi.createTicketType(realId, input)
        })
      )
    }

    return realId
  }

  const handleSaveDraft = async () => {
    setPendingAction('draft')
    try {
      const realId = await persistToServer()
      clearDraft()
      queryClient.invalidateQueries({ queryKey: ['organizer', 'events'] })
      toast.success('Saved as draft')
      navigate(`/organizer/events/${realId}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save this draft')
    } finally {
      setPendingAction(null)
    }
  }

  const handleSubmit = async () => {
    setPendingAction('submit')
    try {
      const realId = await persistToServer()
      await organizerEventsApi.submit(realId)

      clearDraft()
      queryClient.invalidateQueries({ queryKey: ['organizer', 'events'] })
      toast.success(draft.type === 'free' ? 'Your event is live!' : 'Submitted for admin review')
      navigate(`/organizer/events/${realId}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not publish this event')
    } finally {
      setPendingAction(null)
    }
  }

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 6 of 6</p>
      <h2 className="mt-1 text-xl font-bold text-foreground">Review & publish</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {draft.type === 'free'
          ? 'Free events go live right away — no review needed.'
          : canSubmit
            ? 'All paid events are reviewed by our team before going live'
            : 'Your organizer account needs to be approved and have payout details on file before you can submit a paid event — you can still save this as a draft for now.'}
      </p>

      <div className="mt-6 divide-y divide-border rounded-xl border border-border">
        <ReviewRow icon={Type} label="Name" value={draft.title || 'Untitled event'} />
        <ReviewRow icon={Ticket} label="Type" value={draft.type === 'free' ? 'Free' : 'Paid'} />
        <ReviewRow icon={Tag} label="Category" value={draft.categoryName || '—'} />
        <ReviewRow icon={Calendar} label="When" value={whenLabel} />
        <ReviewRow icon={MapPin} label="Location" value={locationLabel} />
        {draft.tags.length > 0 && <ReviewRow icon={Tag} label="Tags" value={draft.tags.join(', ')} />}
        {draft.type === 'free' ? (
          <ReviewRow icon={Ticket} label="Capacity" value={draft.limitCapacity && draft.capacity ? `${draft.capacity} spots` : 'Unlimited'} />
        ) : (
          <ReviewRow icon={Ticket} label="Ticket types" value={ticketTypesLabel} />
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => navigate(wizardStepPath(isNew, eventId, 'details'))}>
          ← Back
        </Button>
        <div className="flex items-center gap-2">
          <ActionBtn
            text="Save as draft"
            onClick={handleSaveDraft}
            loading={pendingAction === 'draft'}
            disabled={pendingAction === 'submit'}
            classname="h-10 px-5 border border-border bg-transparent text-foreground hover:bg-muted"
          />
          {canSubmit && (
            <ActionBtn
              text={draft.type === 'free' ? 'Publish event' : 'Submit for review'}
              onClick={handleSubmit}
              loading={pendingAction === 'submit'}
              disabled={pendingAction === 'draft'}
              classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
            />
          )}
        </div>
      </div>
    </>
  )
}

function ReviewRow({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </span>
      <span className="text-right text-sm font-medium text-foreground">{value}</span>
    </div>
  )
}
