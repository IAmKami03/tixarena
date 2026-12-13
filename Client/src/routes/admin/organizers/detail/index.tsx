import { Link, useParams } from 'react-router'
import { toast } from 'react-toastify'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAdminOrganizer } from '@/features/admin-approvals/use-admin-approvals'
import { useCreatePayoutRecipient, useSuspendOrganizer, useUnsuspendOrganizer } from '@/features/admin-organizers/use-admin-organizers'
import { useAdminPermissions } from '@/features/admin-settings/use-admin-permissions'

const nairaCompact = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 })
const dateFormatter = new Intl.DateTimeFormat('en-NG', { month: 'short', year: 'numeric' })

function eventStatusLabel(status: string) {
  if (status === 'approved' || status === 'postponed') return 'LIVE'
  return status.replace('_', ' ').toUpperCase()
}

/**
 * The "already verified/active" organizer view — distinct from
 * /admin/approvals/organizers/:id (the pending-verification review page).
 * Same GET /admin/organizers/:id endpoint backs both; this one just shows
 * performance (events run, tickets sold, revenue, paid out) instead of a
 * verify/reject decision, since that decision's already been made.
 */
export default function AdminOrganizerDetail() {
  const { id } = useParams<{ id: string }>()
  const { canManageMoney } = useAdminPermissions()
  const { data: organizer, isLoading } = useAdminOrganizer(id)
  const suspendOrganizer = useSuspendOrganizer()
  const unsuspendOrganizer = useUnsuspendOrganizer()
  const createPayoutRecipient = useCreatePayoutRecipient()

  const handleCreatePayoutRecipient = () => {
    if (!organizer) return
    createPayoutRecipient.mutate(organizer._id, {
      onSuccess: () => toast.success('Payout recipient created'),
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleToggleSuspend = () => {
    if (!organizer) return
    const name = organizer.organizerProfile.businessName || organizer.fullname
    if (organizer.isSuspended) {
      unsuspendOrganizer.mutate(organizer._id, { onSuccess: () => toast.success(`${name} reinstated`) })
    } else {
      suspendOrganizer.mutate(organizer._id, { onSuccess: () => toast.success(`${name} suspended`) })
    }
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
  const hasBankDetails = Boolean(profile.accountNumber && profile.bankName)

  return (
    <div className="mx-auto max-w-4xl pb-20">
      <Link to="/admin/organizers" className="flex items-center gap-1 text-xs font-medium text-brand-green">
        <ArrowLeft className="size-3.5" />
        Back to organizer
      </Link>

      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-bold text-foreground">{name}</h1>
        <Badge className={organizer.isSuspended ? 'bg-destructive/10 text-destructive' : 'bg-brand-mint text-brand-green'}>
          {organizer.isSuspended ? 'SUSPENDED' : 'VERIFIED'}
        </Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {profile.publicEmail || organizer.email}. Organizer since {dateFormatter.format(new Date(organizer.createdAt))}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Events" value={String(organizer.eventsRunCount)} />
        <StatCard label="Ticket sold" value={organizer.ticketsSold.toLocaleString('en-NG')} />
        <StatCard label="Revenue" value={`₦${nairaCompact.format(organizer.revenue)}`} />
        <StatCard label="Paid out" value={`₦${nairaCompact.format(organizer.paidOut)}`} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground">Recent event</p>
          {organizer.recentEvents.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No events yet.</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th className="py-2">Event</th>
                  <th className="py-2">Sold</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {organizer.recentEvents.map(event => (
                  <tr key={event._id} className="border-b border-border last:border-0">
                    <td className="py-2 text-foreground">{event.title || 'Untitled event'}</td>
                    <td className="py-2 font-medium text-foreground">{event.sold}</td>
                    <td className="py-2 text-muted-foreground">{eventStatusLabel(event.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground">Profile</p>
            <div className="mt-3 flex flex-col gap-2.5 text-sm">
              <DetailRow label="Category" value={profile.category || '—'} />
              <DetailRow label="City" value={profile.city || '—'} />
              <DetailRow label="Contact" value={profile.publicEmail || organizer.email} />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground">Bank account</p>
            {hasBankDetails ? (
              <>
                <p className="mt-2 text-sm font-medium text-foreground">
                  {profile.bankName}
                  {'*'.repeat(4)}
                  {profile.accountNumber?.slice(-4)}
                </p>
                {profile.paystackRecipientCode ? (
                  <p className="text-xs text-muted-foreground">Verified with Paystack — payout-ready</p>
                ) : (
                  <>
                    <p className="mt-1 text-xs text-destructive">No Paystack payout recipient yet — payouts can't be released until this is set up.</p>
                    {canManageMoney && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="mt-2"
                        loading={createPayoutRecipient.isPending}
                        onClick={handleCreatePayoutRecipient}
                      >
                        Set up payout recipient
                      </Button>
                    )}
                  </>
                )}
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">Not added yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background px-6 py-4 md:pl-72">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <p className="text-xs text-muted-foreground">{organizer.isSuspended ? 'This account is currently suspended.' : 'Verified organizer in good standing.'}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" render={<a href={`mailto:${profile.publicEmail || organizer.email}`} />}>
              Email
            </Button>
            {canManageMoney && (
              <Button
                type="button"
                variant={organizer.isSuspended ? undefined : 'destructive'}
                className={organizer.isSuspended ? 'bg-brand-green text-white hover:bg-brand-green/90' : undefined}
                loading={suspendOrganizer.isPending || unsuspendOrganizer.isPending}
                onClick={handleToggleSuspend}
              >
                {organizer.isSuspended ? 'Reinstate' : 'Suspend'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 font-space text-2xl font-bold text-foreground">{value}</p>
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
