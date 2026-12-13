import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'react-toastify'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RejectReasonDialog } from '@/components/admin/reject-reason-dialog'
import { useAdminRefundRequests, useApproveRefundRequest, useRejectRefundRequest } from '@/features/admin-refunds/use-admin-refunds'
import type { AdminRefundRequest } from '@/features/admin-refunds/api'

const nairaFormatter = new Intl.NumberFormat('en-NG')
const timeAgoFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function timeAgo(iso: string) {
  const hours = Math.round((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60))
  if (hours < 1) return 'Just now'
  if (hours < 24) return timeAgoFormatter.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return days === 1 ? 'Yesterday' : timeAgoFormatter.format(-days, 'day')
}

export function RefundRequestsTab() {
  const { data, isLoading } = useAdminRefundRequests()
  const approveRefund = useApproveRefundRequest()
  const rejectRefund = useRejectRefundRequest()
  const [rejecting, setRejecting] = useState<AdminRefundRequest | null>(null)

  const handleApprove = (request: AdminRefundRequest) => {
    approveRefund.mutate(request._id, {
      onSuccess: () => toast.success('Refund processed'),
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleReject = (reason: string) => {
    if (!rejecting) return
    rejectRefund.mutate(
      { id: rejecting._id, reason },
      {
        onSuccess: () => {
          toast.success('Refund request declined')
          setRejecting(null)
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

  if (!data || data.refundRequests.length === 0) {
    return <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">No pending refund requests.</p>
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <th className="px-4 py-3">Attendee</th>
            <th className="px-4 py-3">Event</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Reason</th>
            <th className="px-4 py-3">Requested</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {data.refundRequests.map(request => {
            const attendeeName = request.requestedBy?.fullname || 'Guest'
            return (
              <tr key={request._id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <Link to={`/admin/refunds/${request._id}`} className="flex items-center gap-2.5 font-medium text-foreground hover:underline">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-mint text-[10px] font-semibold text-brand-green">
                      {attendeeName.slice(0, 2).toUpperCase()}
                    </span>
                    {attendeeName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{request.event.title || 'Untitled event'}</td>
                <td className="px-4 py-3 font-space font-medium text-foreground">₦{nairaFormatter.format(request.amount)}</td>
                <td className="px-4 py-3 text-muted-foreground">{request.reason || '—'}</td>
                <td className="px-4 py-3 text-muted-foreground">{timeAgo(request.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="bg-brand-green text-white hover:bg-brand-green/90"
                      disabled={approveRefund.isPending}
                      onClick={() => handleApprove(request)}
                    >
                      Refund
                    </Button>
                    <Button type="button" size="sm" variant="destructive" onClick={() => setRejecting(request)}>
                      Decline
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <RejectReasonDialog
        open={Boolean(rejecting)}
        onOpenChange={open => !open && setRejecting(null)}
        onConfirm={handleReject}
        isPending={rejectRefund.isPending}
        title="Decline this refund request?"
        description="Let the attendee know why — this doesn't currently get emailed to them automatically, so follow up separately if needed."
      />
    </div>
  )
}
