import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'

/**
 * Shared by event rejection (Approvals) — the server requires a reason
 * there (rejectEventSchema, min 3 chars) since it's emailed to the
 * organizer. Not reused for organizer rejection: rejectOrganizer doesn't
 * accept or store a reason at all right now, so that action stays a plain
 * confirm instead of a dialog that would silently discard whatever the
 * admin typed.
 */
export function RejectReasonDialog({
  open,
  onOpenChange,
  onConfirm,
  isPending,
  title = 'Reject this event?',
  description = "This goes to the organizer as-is, so make it clear enough for them to fix and resubmit.",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (reason: string) => void
  isPending?: boolean
  title?: string
  description?: string
}) {
  const [reason, setReason] = useState('')
  const isValid = reason.trim().length >= 3

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Textarea
          autoFocus
          rows={4}
          placeholder="e.g. Cover image is low resolution — please re-upload before resubmitting."
          value={reason}
          onChange={e => setReason(e.target.value)}
        />

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!isValid || isPending}
            onClick={() => onConfirm(reason.trim())}
          >
            {isPending ? 'Rejecting…' : 'Reject'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
