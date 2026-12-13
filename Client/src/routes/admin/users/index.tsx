import { useState } from 'react'
import { Link } from 'react-router'
import { Loader2, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useAdminUsers } from '@/features/admin-users/use-admin-users'
import type { AdminUsersTab } from '@/features/admin-users/api'
import { cn } from '@/lib/utils'

const TABS: { value: AdminUsersTab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
]

const nairaFormatter = new Intl.NumberFormat('en-NG')
const dateFormatter = new Intl.DateTimeFormat('en-NG', { month: 'short', year: 'numeric' })

export default function AdminUsers() {
  const [tab, setTab] = useState<AdminUsersTab>('all')
  const [search, setSearch] = useState('')
  const { data, isLoading } = useAdminUsers(tab, search)

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Manage</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Users</h1>
      <p className="mt-1 text-sm text-muted-foreground">Attendee accounts across the platform.</p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {TABS.map(t => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTab(t.value)}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
                tab === t.value ? 'border-foreground bg-foreground text-background' : 'border-border bg-card text-foreground hover:bg-muted'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : !data || data.users.length === 0 ? (
          <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">No users match this filter.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Spent</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map(user => (
                  <tr key={user._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <Link to={`/admin/users/${user._id}`} className="flex items-center gap-2.5 font-medium text-foreground hover:underline">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-mint text-[10px] font-semibold text-brand-green">
                          {user.fullname.slice(0, 2).toUpperCase()}
                        </span>
                        {user.fullname}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                    <td className="px-4 py-3 text-foreground">{user.ordersCount}</td>
                    <td className="px-4 py-3 font-space text-foreground">₦{nairaFormatter.format(user.totalSpent)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{dateFormatter.format(new Date(user.createdAt))}</td>
                    <td className="px-4 py-3">
                      <Badge className={user.isSuspended ? 'bg-destructive/10 text-destructive' : 'bg-brand-mint text-brand-green'}>
                        {user.isSuspended ? 'SUSPENDED' : 'Active'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
