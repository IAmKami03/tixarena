import { useNavigate } from 'react-router'
import { Plus, X } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useEventDraft, type DraftTicketType } from '@/features/organizer-events/use-event-draft'
import { useWizardEventId, wizardStepPath } from '@/features/organizer-events/wizard-paths'

/**
 * Step 4 — "RSVP & Capacity" for free events, "Ticket types" for paid ones.
 * One route (.../tickets) rather than two, since every other step is
 * shared between the two flows and the sidebar already swaps the label
 * (see create/layout.tsx). Everything here is local-draft state now —
 * ticket type rows aren't created/updated/deleted on the server until the
 * Review step's final submit, same as every other field in the wizard.
 */
export default function TicketsStep() {
  const { eventId } = useWizardEventId()
  const { draft } = useEventDraft(eventId)

  return draft.type === 'paid' ? <PaidTicketTypes /> : <FreeRsvpCapacity />
}

function FreeRsvpCapacity() {
  const { eventId, isNew } = useWizardEventId()
  const navigate = useNavigate()
  const { draft, setDraft } = useEventDraft(eventId)

  const isValid = !draft.limitCapacity || (draft.capacity.trim() !== '' && Number(draft.capacity) > 0)

  const handleContinue = () => {
    if (!isValid) return
    navigate(wizardStepPath(isNew, eventId, 'details'))
  }

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 4 of 6</p>
      <h2 className="mt-1 text-xl font-bold text-foreground">RSVP & Capacity</h2>
      <p className="mt-1 text-sm text-muted-foreground">Free events collect RSVPs. Set a capacity if the venue is limited.</p>

      <div className="mt-6 flex flex-col gap-4">
        <label className="flex items-center justify-between rounded-xl border border-border p-4">
          <span className="text-sm font-medium text-foreground">Limit Capacity</span>
          <Switch checked={draft.limitCapacity} onCheckedChange={checked => setDraft({ limitCapacity: checked })} />
        </label>

        {draft.limitCapacity && (
          <div>
            <Label htmlFor="capacity" className="text-xs tracking-wide text-muted-foreground uppercase">
              Maximum spots
            </Label>
            <Input
              id="capacity"
              type="number"
              min={1}
              placeholder="e.g 200"
              className="mt-1.5"
              value={draft.capacity}
              onChange={e => setDraft({ capacity: e.target.value })}
            />
          </div>
        )}

        <p className="rounded-lg bg-brand-mint p-3 text-xs text-brand-green">
          Attendees reserve a free spot and get a QR ticket. Leave capacity off for unlimited.
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => navigate(wizardStepPath(isNew, eventId, 'location'))}>
          ← Back
        </Button>
        <ActionBtn
          text="Continue →"
          onClick={handleContinue}
          disabled={!isValid}
          classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </div>
    </>
  )
}

const emptyRow = (id: string): DraftTicketType => ({ id, isExisting: false, name: '', price: '', quantity: '', purchaseLimitPerPerson: '' })

function PaidTicketTypes() {
  const { eventId, isNew } = useWizardEventId()
  const navigate = useNavigate()
  const { draft, setDraft } = useEventDraft(eventId)
  const rows = draft.ticketTypes.length > 0 ? draft.ticketTypes : [emptyRow('new-0')]

  const handleAddRow = () => setDraft({ ticketTypes: [...rows, emptyRow(`new-${rows.length}`)] })

  const handleFieldChange = (id: string, field: keyof DraftTicketType, value: string) =>
    setDraft({ ticketTypes: rows.map(row => (row.id === id ? { ...row, [field]: value } : row)) })

  const handleRemoveRow = (id: string) => setDraft({ ticketTypes: rows.filter(r => r.id !== id) })

  const isRowValid = (row: DraftTicketType) => row.name.trim().length > 0 && Number(row.price) >= 0 && Number(row.quantity) > 0
  const allValid = rows.length > 0 && rows.every(isRowValid)

  const handleContinue = () => {
    if (!allValid) return
    setDraft({ ticketTypes: rows })
    navigate(wizardStepPath(isNew, eventId, 'details'))
  }

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 4 of 6</p>
      <h2 className="mt-1 text-xl font-bold text-foreground">Tickets types</h2>
      <p className="mt-1 text-sm text-muted-foreground">Add one or more ticket types. Each can have its own price and quantity.</p>

      <div className="mt-6 flex flex-col gap-4">
        {rows.map(row => (
          <div key={row.id} className="relative rounded-xl border border-border p-4">
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveRow(row.id)}
                className="absolute top-3 right-3 text-muted-foreground hover:text-destructive"
                aria-label="Remove ticket type"
              >
                <X className="size-4" />
              </button>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label className="text-xs tracking-wide text-muted-foreground uppercase">Type name</Label>
                <Input
                  placeholder="e.g VIP"
                  className="mt-1.5"
                  value={row.name}
                  onChange={e => handleFieldChange(row.id, 'name', e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs tracking-wide text-muted-foreground uppercase">Price (₦)</Label>
                <Input
                  type="number"
                  min={0}
                  placeholder="e.g 15000"
                  className="mt-1.5"
                  value={row.price}
                  onChange={e => handleFieldChange(row.id, 'price', e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs tracking-wide text-muted-foreground uppercase">Quantity</Label>
                <Input
                  type="number"
                  min={1}
                  placeholder="e.g 200"
                  className="mt-1.5"
                  value={row.quantity}
                  onChange={e => handleFieldChange(row.id, 'quantity', e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs tracking-wide text-muted-foreground uppercase">Limit per person</Label>
                <Input
                  type="number"
                  min={1}
                  placeholder="e.g 10"
                  className="mt-1.5"
                  value={row.purchaseLimitPerPerson}
                  onChange={e => handleFieldChange(row.id, 'purchaseLimitPerPerson', e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}

        <Button type="button" variant="outline" className="w-fit" onClick={handleAddRow}>
          <Plus className="size-4" />
          Add ticket type
        </Button>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => navigate(wizardStepPath(isNew, eventId, 'location'))}>
          ← Back
        </Button>
        <ActionBtn
          text="Continue →"
          onClick={handleContinue}
          disabled={!allValid}
          classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </div>
    </>
  )
}
