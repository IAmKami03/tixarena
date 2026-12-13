import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAdminFlags } from '@/features/admin-reports/use-admin-reports'
import { FlagsTab } from './sections/flags-tab'
import { AuditLogTab } from './sections/audit-log-tab'

type ReportsTab = 'flags' | 'audit-log'

export default function AdminReports() {
  const [tab, setTab] = useState<ReportsTab>('flags')
  const { data: flags } = useAdminFlags()

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Needs action</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Reports</h1>
      <p className="mt-1 text-sm text-muted-foreground">Flagged events and users, plus the full platform audit log.</p>

      <div className="mt-5 flex gap-2">
        <TabButton label="Flags" count={flags?.length} active={tab === 'flags'} onClick={() => setTab('flags')} />
        <TabButton label="Audit log" active={tab === 'audit-log'} onClick={() => setTab('audit-log')} />
      </div>

      <div className="mt-5">{tab === 'flags' ? <FlagsTab /> : <AuditLogTab />}</div>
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
        <span className={cn('flex size-4 items-center justify-center rounded-full text-[10px] font-semibold', active ? 'bg-white/20 text-white' : 'bg-destructive text-white')}>
          {count}
        </span>
      )}
    </button>
  )
}
