import { Link } from 'react-router'
import { toast } from 'react-toastify'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAdminPendingOrganizers, useApproveOrganizer } from '@/features/admin-approvals/use-admin-approvals'

const timeAgoFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime()
  const minutes = Math.round(diffMs / (1000 * 60))
  if (minutes < 60) return minutes <= 1 ? 'Just now' : timeAgoFormatter.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours < 24) return timeAgoFormatter.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return days === 1 ? 'Yesterday' : timeAgoFormatter.format(-days, 'day')
}

function maskedAccount(bankName?: string, accountNumber?: string) {
  if (!bankName || !accountNumber) return '—'
  return `${bankName} ••••${accountNumber.slice(-4)}`
}

export function OrganizersTab() {
  const { data, isLoading } = useAdminPendingOrganizers()
  const approveOrganizer = useApproveOrganizer()

  const handleQuickApprove = (id: string, name: string) => {
    approveOrganizer.mutate(id, {
      onSuccess: () => toast.success(`${name} verified`),
      onError: (error: Error) => toast.error(error.message),
    })
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!data || data.organizers.length === 0) {
    return <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">No organizers waiting to be verified.</p>
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <th className="px-4 py-3">Organizer</th>
            <th className="px-4 py-3">Contact</th>
            <th className="px-4 py-3">Bank</th>
            <th className="px-4 py-3">Submitted</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {data.organizers.map(organizer => {
            const name = organizer.organizerProfile.businessName || organizer.fullname
            return (
              <tr key={organizer._id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <Link to={`/admin/approvals/organizers/${organizer._id}`} className="flex items-center gap-2.5 font-medium text-foreground hover:underline">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-mint text-[10px] font-semibold text-brand-green">
                      {name.slice(0, 2).toUpperCase()}
                    </span>
                    {name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{organizer.organizerProfile.publicEmail || organizer.email}</td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                  {maskedAccount(organizer.organizerProfile.bankName, organizer.organizerProfile.accountNumber)}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {organizer.organizerProfile.submittedAt ? timeAgo(organizer.organizerProfile.submittedAt) : '—'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="bg-brand-green text-white hover:bg-brand-green/90"
                      disabled={approveOrganizer.isPending}
                      onClick={() => handleQuickApprove(organizer._id, name)}
                    >
                      Verify
                    </Button>
                    <Button type="button" size="sm" variant="outline" render={<Link to={`/admin/approvals/organizers/${organizer._id}`} />}>
                      Review
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
