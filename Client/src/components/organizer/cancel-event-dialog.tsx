import { useState } from 'react'
import { toast } from 'react-toastify'
import { AlertTriangle } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCancelEvent } from '@/features/organizer-events/use-organizer-events'

/** Only what this dialog actually needs — deliberately not ApiMyEvent, so
 * both the Events list (which has the full type) and the Event Detail
 * page (which uses the slimmer EventDashboard['event'] shape) can pass
 * their own event object straight through without a mismatch. */
interface CancellableEvent {
  _id: string
  title?: string
  type: 'free' | 'paid'
}

const REASON_OPTIONS = [
  'Low ticket sales',
  'Venue unavailable',
  'Organizer emergency',
  'Weather or safety concern',
  'Duplicate or test event',
  'Other',
]

export function CancelEventDialog({
  event,
  open,
  onOpenChange,
}: {
  event: CancellableEvent
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [reasonOption, setReasonOption] = useState<string>('')
  const [customReason, setCustomReason] = useState('')
  const cancelEvent = useCancelEvent()

  const isPaid = event.type === 'paid'
  const finalReason = reasonOption === 'Other' ? customReason.trim() : reasonOption
  const canSubmit = reasonOption && (reasonOption !== 'Other' || customReason.trim().length >= 3)

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setReasonOption('')
      setCustomReason('')
    }
    onOpenChange(nextOpen)
  }

  const handleConfirm = () => {
    if (!finalReason) return
    cancelEvent.mutate(
      { eventId: event._id, reason: finalReason },
      {
        onSuccess: () => {
          toast.success('Event cancelled — attendees are being notified')
          handleClose(false)
        },
        onError: (err: Error) => toast.error(err.message),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel "{event.title || 'this event'}"?</DialogTitle>
          <DialogDescription>This can't be undone. Every attendee will be emailed immediately.</DialogDescription>
        </DialogHeader>

        <div className="flex items-start gap-2.5 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            {isPaid
              ? 'Every paid ticket for this event will be automatically refunded to the original payment method.'
              : 'Every reservation for this event will be cancelled. Since this is a free event, there are no refunds to process.'}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">Reason for cancelling</Label>
            <Select value={reasonOption} onValueChange={(value: unknown) => setReasonOption(value as string)}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue placeholder="Choose a reason" />
              </SelectTrigger>
              <SelectContent>
                {REASON_OPTIONS.map(option => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {reasonOption === 'Other' && (
            <div>
              <Label htmlFor="cancel-reason-other" className="text-xs tracking-wide text-muted-foreground uppercase">
                Tell attendees why
              </Label>
              <Textarea
                id="cancel-reason-other"
                value={customReason}
                onChange={e => setCustomReason(e.target.value)}
                placeholder="This will be included in the email attendees receive"
                className="mt-1.5"
                rows={3}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>
            Never mind
          </Button>
          <Button
            variant="destructive"
            disabled={!canSubmit}
            loading={cancelEvent.isPending}
            onClick={handleConfirm}
          >
            Cancel event
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
