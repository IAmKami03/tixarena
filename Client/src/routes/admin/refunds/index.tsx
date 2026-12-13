import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAdminRefundRequests } from '@/features/admin-refunds/use-admin-refunds'
import { useAdminDisputes } from '@/features/admin-disputes/use-admin-disputes'
import { RefundRequestsTab } from './sections/refund-requests-tab'
import { DisputesTab } from './sections/disputes-tab'

type RefundsTab = 'requests' | 'disputes'

export default function Refunds() {
  const [tab, setTab] = useState<RefundsTab>('requests')
  const { data: requestsData } = useAdminRefundRequests()
  const { data: disputesData } = useAdminDisputes()

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Needs action</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Refunds & dispute</h1>
      <p className="mt-1 text-sm text-muted-foreground">Resolve refund requests and payment disputes, tied to each event's policy.</p>

      <div className="mt-5 flex gap-2">
        <TabButton label="Refund requests" count={requestsData?.meta.total} active={tab === 'requests'} onClick={() => setTab('requests')} />
        <TabButton label="Disputes" count={disputesData?.length} active={tab === 'disputes'} onClick={() => setTab('disputes')} />
      </div>

      <div className="mt-5">{tab === 'requests' ? <RefundRequestsTab /> : <DisputesTab />}</div>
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
        <span className={cn('flex size-4 items-center justify-center rounded-full text-[10px] font-semibold', active ? 'bg-white/20 text-white' : 'bg-amber-400 text-white')}>
          {count}
        </span>
      )}
    </button>
  )
}
