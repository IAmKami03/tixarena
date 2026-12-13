import { useState } from 'react'
import { Link } from 'react-router'
import { Loader2, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useAdminEvents } from '@/features/admin-events/use-admin-events'
import type { AdminEventsTab } from '@/features/admin-events/api'
import { cn } from '@/lib/utils'

const TABS: { value: AdminEventsTab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'live', label: 'Live' },
  { value: 'flagged', label: 'Flagged' },
  { value: 'past', label: 'Past' },
  { value: 'rejected', label: 'Rejected' },
]

const STATUS_STYLES: Record<string, string> = {
  approved: 'bg-brand-mint text-brand-green',
  postponed: 'bg-brand-mint text-brand-green',
  pending_approval: 'bg-amber-100 text-amber-700',
  rejected: 'bg-destructive/10 text-destructive',
  removed: 'bg-destructive/10 text-destructive',
  cancelled: 'bg-muted text-muted-foreground',
  draft: 'bg-muted text-muted-foreground',
}

function statusLabel(status: string) {
  if (status === 'approved' || status === 'postponed') return 'LIVE'
  if (status === 'pending_approval') return 'PENDING'
  return status.toUpperCase()
}

export default function AdminEvents() {
  const [tab, setTab] = useState<AdminEventsTab>('all')
  const [search, setSearch] = useState('')
  const { data, isLoading } = useAdminEvents(tab, search)

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Manage</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Events</h1>
      <p className="mt-1 text-sm text-muted-foreground">Every event on the platform. Moderate or remove any of them.</p>

      <div className="relative mt-5">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search by name" className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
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
        ) : !data || data.events.length === 0 ? (
          <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">No events match this filter.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Organizer</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Sold</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.events.map(event => (
                  <tr key={event._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <Link to={`/admin/events/${event._id}`} className="flex items-center gap-2.5 font-medium text-foreground hover:underline">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-mint text-[10px] font-semibold text-brand-green">
                          {(event.title || '??').slice(0, 2).toUpperCase()}
                        </span>
                        {event.title || 'Untitled event'}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{event.organizer.organizerProfile?.businessName || event.organizer.fullname}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className={event.type === 'paid' ? 'bg-brand-mint text-brand-green' : 'bg-muted text-foreground'}>
                        {event.type.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{event.capacity ? `${event.ticketsSoldCount}/${event.capacity}` : event.ticketsSoldCount || '—'}</td>
                    <td className="px-4 py-3">
                      <Badge className={cn(STATUS_STYLES[event.status] ?? 'bg-muted text-muted-foreground', event.flagged && 'bg-destructive/10 text-destructive')}>
                        {event.flagged ? 'FLAGGED' : statusLabel(event.status)}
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
