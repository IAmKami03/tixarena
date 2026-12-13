import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'react-toastify'
import { ArrowLeft, Building2, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useAdminOrganizer, useApproveOrganizer, useRejectOrganizer } from '@/features/admin-approvals/use-admin-approvals'

const nairaFormatter = new Intl.NumberFormat('en-NG')
const timeAgoFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function timeAgo(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / (1000 * 60))
  if (minutes < 60) return minutes <= 1 ? 'Just now' : timeAgoFormatter.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  return hours < 24 ? timeAgoFormatter.format(-hours, 'hour') : timeAgoFormatter.format(-Math.round(hours / 24), 'day')
}

export default function AdminOrganizerReview() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: organizer, isLoading } = useAdminOrganizer(id)
  const approveOrganizer = useApproveOrganizer()
  const rejectOrganizer = useRejectOrganizer()
  const [isRejectConfirmOpen, setIsRejectConfirmOpen] = useState(false)

  const handleApprove = () => {
    if (!organizer) return
    approveOrganizer.mutate(organizer._id, {
      onSuccess: () => {
        toast.success(`${organizer.organizerProfile.businessName || organizer.fullname} approved`)
        navigate('/admin/approvals')
      },
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleReject = () => {
    if (!organizer) return
    rejectOrganizer.mutate(organizer._id, {
      onSuccess: () => {
        toast.success(`${organizer.organizerProfile.businessName || organizer.fullname} rejected`)
        navigate('/admin/approvals')
      },
      onError: (error: Error) => toast.error(error.message),
    })
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!organizer) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Organizer not found.</p>
  }

  const profile = organizer.organizerProfile
  const name = profile.businessName || organizer.fullname
  const isPending = profile.approvalStatus === 'pending'
  const hasBankDetails = Boolean(profile.accountNumber && profile.bankName)

  return (
    <div className="mx-auto max-w-3xl pb-20">
      <Link to="/admin/approvals" className="flex items-center gap-1 text-xs font-medium text-brand-green">
        <ArrowLeft className="size-3.5" />
        Back to Approvals
      </Link>

      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-bold text-foreground">{name}</h1>
        <Badge className={isPending ? 'bg-amber-100 text-amber-700' : 'bg-muted text-muted-foreground'}>
          {isPending ? 'PENDING VERIFICATION' : profile.approvalStatus.toUpperCase()}
        </Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{profile.publicEmail || organizer.email}</p>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground">Organization</p>
            <div className="mt-3 flex flex-col gap-2.5 text-sm">
              <DetailRow label="Name" value={name} />
              <DetailRow label="Category" value={profile.category || '—'} />
              <DetailRow label="City" value={profile.city || '—'} />
              <DetailRow label="Contact" value={profile.publicEmail || organizer.email} />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground">Verification documents</p>
            <div className="mt-3 flex flex-col gap-2.5 text-sm">
              <DocumentRow label="CAC certificate" url={profile.cacCertificateUrl} />
              <DocumentRow label="Director ID" url={profile.directorIdUrl} />
              <DocumentRow label="Proof of address" url={profile.proofOfAddressUrl} />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Building2 className="size-4 text-muted-foreground" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {hasBankDetails ? `${profile.bankName}: ${'*'.repeat(6)}${profile.accountNumber?.slice(-4)}` : 'No bank details yet'}
                </p>
                {hasBankDetails && <p className="text-xs text-muted-foreground">Verified with Paystack</p>}
              </div>
            </div>
            {hasBankDetails && (
              <div className="mt-3 flex flex-col gap-2 text-sm">
                <DetailRow label="Account name" value={profile.accountName || '—'} />
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground">History</p>
            <div className="mt-3 flex flex-col gap-2.5 text-sm">
              <DetailRow label="events run" value={organizer.eventsRunCount > 0 ? String(organizer.eventsRunCount) : '0 (new)'} />
              <DetailRow label="Submitted" value={profile.submittedAt ? timeAgo(profile.submittedAt) : '—'} />
              {organizer.revenue > 0 && <DetailRow label="Lifetime revenue" value={`₦${nairaFormatter.format(organizer.revenue)}`} />}
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background px-6 py-4 md:pl-72">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <p className="text-xs text-muted-foreground">Verify the bank details before approving{isPending ? '' : ' — already reviewed'}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setIsRejectConfirmOpen(true)}>
              Reject
            </Button>
            <Button
              type="button"
              className="bg-brand-green text-white hover:bg-brand-green/90"
              loading={approveOrganizer.isPending}
              disabled={!hasBankDetails}
              onClick={handleApprove}
            >
              ✓ Approve organizer
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={isRejectConfirmOpen} onOpenChange={setIsRejectConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject {name}?</DialogTitle>
            <DialogDescription>
              They'll need to re-submit their organizer profile from scratch. This doesn't currently notify them with a specific reason —
              worth following up by email separately if they'll need context.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsRejectConfirmOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" loading={rejectOrganizer.isPending} onClick={handleReject}>
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="max-w-[65%] text-right font-medium text-foreground">{value}</span>
    </div>
  )
}

function DocumentRow({ label, url }: { label: string; url?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-green hover:underline">
          View →
        </a>
      ) : (
        <span className="text-muted-foreground/60">Not provided</span>
      )}
    </div>
  )
}
