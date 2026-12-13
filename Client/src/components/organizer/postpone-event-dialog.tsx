import { useState } from 'react'
import { toast } from 'react-toastify'
import { CalendarClock } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { usePostponeEvent } from '@/features/organizer-events/use-organizer-events'

/** See the matching comment in cancel-event-dialog.tsx — deliberately a
 * minimal shape, not ApiMyEvent, so both call sites' event objects work
 * without a type mismatch. */
interface PostponableEvent {
  _id: string
  title?: string
}

const REASON_OPTIONS = ['Venue unavailable', 'Scheduling conflict', 'Weather or safety concern', 'Not enough tickets sold yet', 'Other']

export function PostponeEventDialog({
  event,
  open,
  onOpenChange,
}: {
  event: PostponableEvent
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [newDateTime, setNewDateTime] = useState('')
  const [reasonOption, setReasonOption] = useState<string>('')
  const [customReason, setCustomReason] = useState('')
  const postponeEvent = usePostponeEvent()

  const finalReason = reasonOption === 'Other' ? customReason.trim() : reasonOption || undefined

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setNewDateTime('')
      setReasonOption('')
      setCustomReason('')
    }
    onOpenChange(nextOpen)
  }

  const handleConfirm = () => {
    if (!newDateTime) return
    postponeEvent.mutate(
      { eventId: event._id, newStartDate: new Date(newDateTime).toISOString(), reason: finalReason },
      {
        onSuccess: () => {
          toast.success('Event postponed — attendees are being notified of the new date')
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
          <DialogTitle>Postpone "{event.title || 'this event'}"</DialogTitle>
          <DialogDescription>Existing tickets stay valid for the new date — no refunds happen automatically.</DialogDescription>
        </DialogHeader>

        <div className="flex items-start gap-2.5 rounded-lg bg-brand-mint p-3 text-sm text-brand-green">
          <CalendarClock className="mt-0.5 size-4 shrink-0" />
          <p>Attendees who can't make the new date can still request a refund themselves from My Tickets.</p>
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <Label htmlFor="postpone-date" className="text-xs tracking-wide text-muted-foreground uppercase">
              New date & time
            </Label>
            <Input
              id="postpone-date"
              type="datetime-local"
              value={newDateTime}
              onChange={e => setNewDateTime(e.target.value)}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">Reason (optional)</Label>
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
            <Textarea
              value={customReason}
              onChange={e => setCustomReason(e.target.value)}
              placeholder="This will be included in the email attendees receive"
              rows={3}
            />
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>
            Never mind
          </Button>
          <Button disabled={!newDateTime} loading={postponeEvent.isPending} onClick={handleConfirm} className="bg-brand-green text-white hover:bg-brand-green/90">
            Postpone event
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
