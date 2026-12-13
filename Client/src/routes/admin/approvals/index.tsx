import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAdminPendingEvents, useAdminPendingOrganizers } from '@/features/admin-approvals/use-admin-approvals'
import { EventsTab } from './sections/events-tab'
import { OrganizersTab } from './sections/organizers-tab'

type ApprovalsTab = 'events' | 'organizers'

export default function Approvals() {
  const [tab, setTab] = useState<ApprovalsTab>('events')
  const { data: eventsData } = useAdminPendingEvents()
  const { data: organizersData } = useAdminPendingOrganizers()

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Needs action</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Approvals</h1>
      <p className="mt-1 text-sm text-muted-foreground">Review what's waiting to go live. Approve to publish or reject with a reason.</p>

      <div className="mt-5 flex gap-2">
        <TabButton label="Events" count={eventsData?.meta.total} active={tab === 'events'} onClick={() => setTab('events')} />
        <TabButton label="Organizers" count={organizersData?.meta.total} active={tab === 'organizers'} onClick={() => setTab('organizers')} />
      </div>

      <div className="mt-5">{tab === 'events' ? <EventsTab /> : <OrganizersTab />}</div>
    </div>
  )
}

function TabButton({ label, count, active, onClick }: { label: string; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
        active ? 'border-foreground bg-foreground text-background' : 'border-border bg-card text-foreground hover:bg-muted'
      )}
    >
      {label}
      {Boolean(count) && (
        <span
          className={cn(
            'flex size-4 items-center justify-center rounded-full text-[10px] font-semibold',
            active ? 'bg-white/20 text-white' : 'bg-amber-400 text-white'
          )}
        >
          {count}
        </span>
      )}
    </button>
  )
}
