import { Link, useParams } from 'react-router'
import { toast } from 'react-toastify'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAdminUser, useSuspendAttendee, useUnsuspendAttendee } from '@/features/admin-users/use-admin-users'
import { useAdminPermissions } from '@/features/admin-settings/use-admin-permissions'

const nairaFormatter = new Intl.NumberFormat('en-NG')
const dateFormatter = new Intl.DateTimeFormat('en-NG', { month: 'short', year: 'numeric' })
const shortDateFormatter = new Intl.DateTimeFormat('en-NG', { month: 'short', day: 'numeric' })

export default function AdminUserDetail() {
  const { id } = useParams<{ id: string }>()
  const { canManageMoney } = useAdminPermissions()
  const { data: user, isLoading } = useAdminUser(id)
  const suspendAttendee = useSuspendAttendee()
  const unsuspendAttendee = useUnsuspendAttendee()

  const handleToggleSuspend = () => {
    if (!user) return
    if (user.isSuspended) {
      unsuspendAttendee.mutate(user._id, { onSuccess: () => toast.success(`${user.fullname} reinstated`) })
    } else {
      suspendAttendee.mutate(user._id, { onSuccess: () => toast.success(`${user.fullname} suspended`) })
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!user) {
    return <p className="py-16 text-center text-sm text-muted-foreground">User not found.</p>
  }

  return (
    <div className="mx-auto max-w-3xl pb-20">
      <Link to="/admin/users" className="flex items-center gap-1 text-xs font-medium text-brand-green">
        <ArrowLeft className="size-3.5" />
        Back to users
      </Link>

      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-bold text-foreground">{user.fullname}</h1>
        <Badge className={user.isSuspended ? 'bg-destructive/10 text-destructive' : 'bg-brand-mint text-brand-green'}>
          {user.isSuspended ? 'SUSPENDED' : 'Active'}
        </Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {user.email}. Joined {dateFormatter.format(new Date(user.createdAt))}
      </p>

      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Orders</p>
          <p className="mt-1 font-space text-2xl font-bold text-foreground">{user.ordersCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Total spent</p>
          <p className="mt-1 font-space text-2xl font-bold text-foreground">₦{nairaFormatter.format(user.totalSpent)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Status</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{user.isSuspended ? 'Suspended' : 'Active'}</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-border bg-card p-5">
        <p className="text-sm font-semibold text-foreground">Order history</p>
        {user.orderHistory.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <th className="py-2">Event</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {user.orderHistory.map((order, i) => (
                <tr key={i} className="border-b border-border last:border-0">
                  <td className="py-2 text-foreground">{order.event.title || 'Untitled event'}</td>
                  <td className="py-2 font-space font-medium text-foreground">₦{nairaFormatter.format(order.amount)}</td>
                  <td className="py-2 text-muted-foreground">{shortDateFormatter.format(new Date(order.createdAt))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background px-6 py-4 md:pl-72">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <p className="text-xs text-muted-foreground">{user.isSuspended ? 'This account is currently suspended.' : 'Account in good standing.'}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" render={<a href={`mailto:${user.email}`} />}>
              Message
            </Button>
            {canManageMoney && (
              <Button
                type="button"
                variant={user.isSuspended ? undefined : 'destructive'}
                className={user.isSuspended ? 'bg-brand-green text-white hover:bg-brand-green/90' : undefined}
                loading={suspendAttendee.isPending || unsuspendAttendee.isPending}
                onClick={handleToggleSuspend}
              >
                {user.isSuspended ? 'Reinstate account' : 'Suspend account'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
