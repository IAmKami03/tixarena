import { useState } from 'react'
import { toast } from 'react-toastify'
import { Flag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { useReportEvent } from '@/features/events/use-events'

/**
 * The one real "Report" trigger in the whole app — feeds
 * POST /events/:id/report, which lands in the admin Reports > Flags
 * queue. Reporting the organizer reuses this same event-page dialog
 * (targetType switches which subject the report is filed against) rather
 * than needing a separate public organizer-profile page, since there
 * isn't one anywhere else an attendee interacts with an organizer directly.
 */
export function ReportEventDialog({ eventId, organizerName }: { eventId: string; organizerName: string }) {
  const [open, setOpen] = useState(false)
  const [targetType, setTargetType] = useState<'event' | 'organizer'>('event')
  const [reason, setReason] = useState('')
  const reportEvent = useReportEvent()

  const isValid = reason.trim().length >= 10

  const handleSubmit = () => {
    reportEvent.mutate(
      { eventId, targetType, reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success("Thanks — our team will take a look")
          setOpen(false)
          setReason('')
        },
        onError: (error: Error) => toast.error(error.message),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-destructive">
        <Flag className="size-3.5" />
        Report
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report this listing</DialogTitle>
          <DialogDescription>Let us know if something's off — our team reviews every report.</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTargetType('event')}
            className={cn(
              'flex-1 rounded-lg border px-3 py-2 text-sm font-medium',
              targetType === 'event' ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground'
            )}
          >
            The event
          </button>
          <button
            type="button"
            onClick={() => setTargetType('organizer')}
            className={cn(
              'flex-1 rounded-lg border px-3 py-2 text-sm font-medium',
              targetType === 'organizer' ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground'
            )}
          >
            {organizerName}
          </button>
        </div>

        <Textarea
          autoFocus
          rows={4}
          placeholder="What happened? Be as specific as you can."
          value={reason}
          onChange={e => setReason(e.target.value)}
        />

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" disabled={!isValid || reportEvent.isPending} onClick={handleSubmit}>
            {reportEvent.isPending ? 'Submitting…' : 'Submit report'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
