import { useState } from 'react'
import { Link } from 'react-router'
import { Loader2, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useAdminOrganizers } from '@/features/admin-organizers/use-admin-organizers'
import type { AdminOrganizersTab } from '@/features/admin-organizers/api'
import { cn } from '@/lib/utils'

const TABS: { value: AdminOrganizersTab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'verified', label: 'Verified' },
  { value: 'pending', label: 'Pending' },
  { value: 'suspended', label: 'Suspended' },
]

const nairaCompact = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 })

export default function AdminOrganizers() {
  const [tab, setTab] = useState<AdminOrganizersTab>('all')
  const [search, setSearch] = useState('')
  const { data, isLoading } = useAdminOrganizers(tab, search)

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Manage</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Organizers</h1>
      <p className="mt-1 text-sm text-muted-foreground">Event organizer accounts, their verification status and performance.</p>

      <div className="relative mt-5">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search name, email" className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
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

      <div className="mt-4">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : !data || data.organizers.length === 0 ? (
          <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">No organizers match this filter.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">Organizer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Events</th>
                  <th className="px-4 py-3">Revenue</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.organizers.map(organizer => {
                  const name = organizer.organizerProfile.businessName || organizer.fullname
                  const status = organizer.isSuspended ? 'SUSPENDED' : organizer.organizerProfile.approvalStatus === 'approved' ? 'VERIFIED' : 'PENDING'
                  return (
                    <tr key={organizer._id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3">
                        <Link to={`/admin/organizers/${organizer._id}`} className="flex items-center gap-2.5 font-medium text-foreground hover:underline">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-mint text-[10px] font-semibold text-brand-green">
                            {name.slice(0, 2).toUpperCase()}
                          </span>
                          <span>
                            {name}
                            <span className="block text-xs font-normal text-muted-foreground">{organizer.organizerProfile.city ?? ''}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{organizer.email}</td>
                      <td className="px-4 py-3 text-foreground">{organizer.eventsCount}</td>
                      <td className="px-4 py-3 font-space text-foreground">{organizer.revenue > 0 ? `₦${nairaCompact.format(organizer.revenue)}` : '—'}</td>
                      <td className="px-4 py-3">
                        <Badge
                          className={cn(
                            status === 'VERIFIED' && 'bg-brand-mint text-brand-green',
                            status === 'PENDING' && 'bg-amber-100 text-amber-700',
                            status === 'SUSPENDED' && 'bg-destructive/10 text-destructive'
                          )}
                        >
                          {status}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
