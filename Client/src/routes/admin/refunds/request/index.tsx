import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'react-toastify'
import { AlertTriangle, ArrowLeft, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RejectReasonDialog } from '@/components/admin/reject-reason-dialog'
import { useAdminRefundRequest, useApproveRefundRequest, useRejectRefundRequest } from '@/features/admin-refunds/use-admin-refunds'

const nairaFormatter = new Intl.NumberFormat('en-NG')
const timeAgoFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function timeAgo(iso: string) {
  const hours = Math.round((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60))
  if (hours < 1) return 'Just now'
  if (hours < 24) return timeAgoFormatter.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return days === 1 ? 'Yesterday' : timeAgoFormatter.format(-days, 'day')
}

function refundPolicyLabel(policy?: { type: 'no-refunds' | 'refund-until-days-before'; daysBefore?: number }) {
  if (!policy || policy.type === 'no-refunds') return 'No refunds'
  return `Refunds until ${policy.daysBefore ?? 3} days before`
}

export default function AdminRefundRequestDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: request, isLoading } = useAdminRefundRequest(id)
  const approveRefund = useApproveRefundRequest()
  const rejectRefund = useRejectRefundRequest()
  const [isRejecting, setIsRejecting] = useState(false)

  const handleApprove = () => {
    if (!request) return
    approveRefund.mutate(request._id, {
      onSuccess: () => {
        toast.success('Refund processed')
        navigate('/admin/refunds')
      },
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleReject = (reason: string) => {
    if (!request) return
    rejectRefund.mutate(
      { id: request._id, reason },
      {
        onSuccess: () => {
          toast.success('Refund request declined')
          navigate('/admin/refunds')
        },
        onError: (error: Error) => toast.error(error.message),
      }
    )
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!request) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Refund request not found.</p>
  }

  const attendeeName = request.requestedBy?.fullname || request.ticket?.attendeeName || 'Guest'
  const isNonRefundable = request.event.refundPolicy?.type === 'no-refunds'
  const isPending = request.status === 'pending'

  return (
    <div className="mx-auto max-w-3xl pb-20">
      <Link to="/admin/refunds" className="flex items-center gap-1 text-xs font-medium text-brand-green">
        <ArrowLeft className="size-3.5" />
        Back to Refunds
      </Link>

      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-bold text-foreground">Refund request</h1>
        <Badge className={isPending ? 'bg-amber-100 text-amber-700' : 'bg-muted text-muted-foreground'}>{request.status.toUpperCase()}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {attendeeName}. {request.event.title || 'Untitled event'}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground">Order</p>
          <div className="mt-3 flex flex-col gap-2.5 text-sm">
            <DetailRow label="Attendee" value={attendeeName} />
            <DetailRow label="Event" value={request.event.title || 'Untitled event'} />
            <DetailRow label="Reference" value={request.order?.paystackReference || '—'} mono />
            <DetailRow label="Amount" value={`₦${nairaFormatter.format(request.amount)}`} strike={request.status === 'processed'} />
            <DetailRow label="Requested" value={timeAgo(request.createdAt)} />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground">Reason & policy</p>
          <div className="mt-3 flex flex-col gap-2.5 text-sm">
            <DetailRow label="Attendee reason" value={request.reason || '—'} />
            <DetailRow label="Event policy" value={refundPolicyLabel(request.event.refundPolicy)} />
          </div>

          {isNonRefundable ? (
            <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-destructive/10 p-2.5 text-xs text-destructive">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              This event is marked non-refundable. Approving overrides the organizer policy.
            </p>
          ) : (
            <p className="mt-3 text-xs text-muted-foreground">This request appears to fall within the event refund window</p>
          )}
        </div>
      </div>

      {isPending && (
        <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background px-6 py-4 md:pl-72">
          <div className="mx-auto flex max-w-3xl items-center justify-between">
            <p className="text-xs text-muted-foreground">Refunds are returned via the original payment method.</p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setIsRejecting(true)}>
                Decline
              </Button>
              <Button type="button" className="bg-brand-green text-white hover:bg-brand-green/90" loading={approveRefund.isPending} onClick={handleApprove}>
                ✓ Approve refund
              </Button>
            </div>
          </div>
        </div>
      )}

      <RejectReasonDialog
        open={isRejecting}
        onOpenChange={setIsRejecting}
        onConfirm={handleReject}
        isPending={rejectRefund.isPending}
        title="Decline this refund request?"
        description="Let the attendee know why — this doesn't currently get emailed to them automatically, so follow up separately if needed."
      />
    </div>
  )
}

function DetailRow({ label, value, mono, strike }: { label: string; value: string; mono?: boolean; strike?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className={`max-w-[65%] text-right font-medium text-foreground ${mono ? 'font-mono text-xs' : ''} ${strike ? 'line-through' : ''}`}>{value}</span>
    </div>
  )
}
