import { Link } from 'react-router'
import { Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAdminFlags, useDismissEventFlag, useDismissOrganizerFlag } from '@/features/admin-reports/use-admin-reports'
import { toast } from 'react-toastify'

export function FlagsTab() {
  const { data: flags, isLoading } = useAdminFlags()
  const dismissEventFlag = useDismissEventFlag()
  const dismissOrganizerFlag = useDismissOrganizerFlag()

  const handleDismiss = (targetType: 'event' | 'organizer', targetId: string) => {
    const mutation = targetType === 'event' ? dismissEventFlag : dismissOrganizerFlag
    mutation.mutate(targetId, {
      onSuccess: () => toast.success('Flag dismissed'),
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

  if (!flags || flags.length === 0) {
    return <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">Nothing flagged right now.</p>
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <th className="px-4 py-3">Subject</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Reason</th>
            <th className="px-4 py-3">Reports</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {flags.map(flag => (
            <tr key={`${flag.targetType}-${flag.targetId}`} className="border-b border-border last:border-0">
              <td className="px-4 py-3">
                <Link
                  to={`/admin/reports/flags/${flag.targetType === 'event' ? 'events' : 'organizers'}/${flag.targetId}`}
                  className="flex items-center gap-2.5 font-medium text-foreground hover:underline"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-mint text-[10px] font-semibold text-brand-green">
                    {flag.subject.slice(0, 2).toUpperCase()}
                  </span>
                  {flag.subject}
                </Link>
              </td>
              <td className="px-4 py-3">
                <Badge className={flag.targetType === 'event' ? 'bg-brand-mint text-brand-green' : 'bg-amber-100 text-amber-700'}>
                  {flag.targetType.toUpperCase()}
                </Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{flag.reason}</td>
              <td className="px-4 py-3 font-medium text-foreground">{flag.reportCount}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => handleDismiss(flag.targetType, flag.targetId)}>
                    Dismiss
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    render={<Link to={`/admin/reports/flags/${flag.targetType === 'event' ? 'events' : 'organizers'}/${flag.targetId}`} />}
                  >
                    Suspend
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
