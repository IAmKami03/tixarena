import { useState } from 'react'
import { toast } from 'react-toastify'
import { Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { useAcceptDisputeLoss, useAdminDisputes, useChallengeDispute } from '@/features/admin-disputes/use-admin-disputes'
import { useAdminPermissions } from '@/features/admin-settings/use-admin-permissions'
import type { AdminDisputeListItem } from '@/features/admin-disputes/api'
import { cn } from '@/lib/utils'

const nairaFormatter = new Intl.NumberFormat('en-NG')

const STATUS_LABELS: Record<string, string> = {
  'awaiting-merchant-feedback': 'Open',
  'awaiting-bank-feedback': 'Open',
  pending: 'Open',
  challenged: 'Challenged',
}

/**
 * Backed by real Paystack disputes now — see Dispute model, the
 * charge.dispute.create/.resolve webhook handler in payment.controller.ts,
 * and PaystackService.challengeDispute/acceptDisputeLoss. Resolved/
 * accepted-loss disputes fall off this list once Paystack confirms them
 * (listDisputes filters to open ones only), so there's no separate
 * "history" section here the way Payouts has one.
 */
export function DisputesTab() {
  const { data: disputes, isLoading } = useAdminDisputes()
  const { canManageMoney } = useAdminPermissions()
  const challengeDispute = useChallengeDispute()
  const acceptDisputeLoss = useAcceptDisputeLoss()
  const [challenging, setChallenging] = useState<AdminDisputeListItem | null>(null)
  const [serviceDetails, setServiceDetails] = useState('')

  const handleAcceptLoss = (dispute: AdminDisputeListItem) => {
    acceptDisputeLoss.mutate(dispute._id, {
      onSuccess: () => toast.success('Dispute conceded — Paystack will refund the customer'),
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleChallenge = () => {
    if (!challenging || serviceDetails.trim().length < 10) return
    challengeDispute.mutate(
      { id: challenging._id, serviceDetails: serviceDetails.trim() },
      {
        onSuccess: () => {
          toast.success('Dispute challenged')
          setChallenging(null)
          setServiceDetails('')
        },
        onError: (error: Error) => toast.error(error.message),
      }
    )
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!disputes || disputes.length === 0) {
    return <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">No open disputes.</p>
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <th className="px-4 py-3">Attendee</th>
            <th className="px-4 py-3">Event</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Processor</th>
            <th className="px-4 py-3">Status</th>
            {canManageMoney && <th className="px-4 py-3" />}
          </tr>
        </thead>
        <tbody>
          {disputes.map(dispute => (
            <tr key={dispute._id} className="border-b border-border last:border-0">
              <td className="px-4 py-3">
                <span className="flex items-center gap-2.5 font-medium text-foreground">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-mint text-[10px] font-semibold text-brand-green">
                    {dispute.attendeeName.slice(0, 2).toUpperCase()}
                  </span>
                  {dispute.attendeeName}
                </span>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{dispute.event.title || 'Untitled event'}</td>
              <td className="px-4 py-3 font-space font-medium text-foreground">₦{nairaFormatter.format(dispute.amount)}</td>
              <td className="px-4 py-3 text-muted-foreground">Paystack</td>
              <td className="px-4 py-3">
                <Badge className={cn(dispute.status === 'challenged' ? 'bg-brand-mint text-brand-green' : 'bg-amber-100 text-amber-700')}>
                  {STATUS_LABELS[dispute.status] ?? dispute.status}
                </Badge>
              </td>
              {canManageMoney && (
                <td className="px-4 py-3">
                  {dispute.status !== 'challenged' && (
                    <div className="flex justify-end gap-2">
                      <Button type="button" size="sm" variant="outline" onClick={() => setChallenging(dispute)}>
                        Challenge
                      </Button>
                      <Button type="button" size="sm" variant="destructive" loading={acceptDisputeLoss.isPending} onClick={() => handleAcceptLoss(dispute)}>
                        Accept loss
                      </Button>
                    </div>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <Dialog open={Boolean(challenging)} onOpenChange={open => !open && setChallenging(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Challenge this dispute?</DialogTitle>
            <DialogDescription>
              Describe what was actually delivered — the event took place, a valid ticket was issued and used, etc. This gets submitted to Paystack
              as evidence.
            </DialogDescription>
          </DialogHeader>

          <Textarea
            autoFocus
            rows={4}
            placeholder="e.g. Ticket EVT-8FQ2 was issued and checked in at the event on Feb 14. The customer attended and no refund was requested beforehand."
            value={serviceDetails}
            onChange={e => setServiceDetails(e.target.value)}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setChallenging(null)}>
              Cancel
            </Button>
            <Button type="button" disabled={serviceDetails.trim().length < 10} loading={challengeDispute.isPending} onClick={handleChallenge}>
              Submit challenge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
