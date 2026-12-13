import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAdminRevenue } from '@/features/admin-revenue/use-admin-revenue'

const nairaFormatter = new Intl.NumberFormat('en-NG')
const nairaCompact = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 })

function downloadCsv(rows: { label: string; grossSales: number; commission: number; promotion: number; total: number }[]) {
  const header = ['Month', 'Gross sales', 'Commission', 'Promotion', 'Total']
  const lines = [header, ...rows.map(r => [r.label, r.grossSales, r.commission, r.promotion, r.total])]
  const csv = lines.map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'eventra-revenue.csv'
  link.click()
  URL.revokeObjectURL(url)
}

export default function AdminRevenue() {
  const { data, isLoading } = useAdminRevenue()

  if (isLoading || !data) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const commissionPct = data.platformRevenue > 0 ? Math.round((data.commissionRevenue / data.platformRevenue) * 100) : 0
  const promotionPct = 100 - commissionPct
  const pieData = [
    { name: 'Promotions', value: data.promotionRevenue, color: 'var(--brand-green)' },
    { name: 'Commission (5%)', value: data.commissionRevenue, color: '#f59e0b' },
  ]

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Platform</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">Revenue</h1>
          <p className="mt-1 text-sm text-muted-foreground">Where Eventra's earnings come from, over time.</p>
        </div>
        <Button type="button" variant="outline" onClick={() => downloadCsv(data.monthlyBreakdown)}>
          <Download className="size-4" />
          Export CSV
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Platform revenue" value={`₦${nairaCompact.format(data.platformRevenue)}`} />
        <StatCard label="Commission (5%)" value={`₦${nairaCompact.format(data.commissionRevenue)}`} hint="From ticket sales" />
        <StatCard label="Promotions" value={`₦${nairaCompact.format(data.promotionRevenue)}`} hint="Featured placement" />
        <StatCard label="Gross ticket sales" value={`₦${nairaCompact.format(data.grossTicketSales)}`} hint="Platform GMV" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <p className="text-sm font-semibold text-foreground">Revenue by source</p>
          <div className="mt-2 flex items-center gap-6">
            <div className="relative h-40 w-40 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" innerRadius={48} outerRadius={70} paddingAngle={3}>
                    {pieData.map(entry => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `₦${nairaFormatter.format(value)}`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="font-space text-lg font-bold text-foreground">₦{nairaCompact.format(data.platformRevenue)}</p>
                <p className="text-[10px] text-muted-foreground">REVENUE</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <LegendRow color="var(--brand-green)" label="Promotions" pct={promotionPct} />
              <LegendRow color="#f59e0b" label="Commission (5%)" pct={commissionPct} />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-semibold text-foreground">Top earning events</p>
          {data.topEarningEvents.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No paid sales yet.</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th className="py-2">Event</th>
                  <th className="py-2">Organizer</th>
                  <th className="py-2 text-right">Commission</th>
                </tr>
              </thead>
              <tbody>
                {data.topEarningEvents.map(e => (
                  <tr key={e.eventId} className="border-b border-border last:border-0">
                    <td className="py-2 text-foreground">{e.eventTitle || 'Untitled event'}</td>
                    <td className="py-2 text-muted-foreground">{e.organizerName}</td>
                    <td className="py-2 text-right font-space font-medium text-foreground">₦{nairaFormatter.format(e.commission)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <Card className="mt-4 p-5">
        <p className="text-sm font-semibold text-foreground">Monthly breakdown</p>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <th className="py-2">Month</th>
              <th className="py-2">Gross sales</th>
              <th className="py-2">Commission</th>
              <th className="py-2">Promotion</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.monthlyBreakdown.map(m => (
              <tr key={m.label} className="border-b border-border last:border-0">
                <td className="py-2 text-foreground">{m.label}</td>
                <td className="py-2 font-space text-muted-foreground">₦{nairaCompact.format(m.grossSales)}</td>
                <td className="py-2 font-space text-muted-foreground">₦{nairaCompact.format(m.commission)}</td>
                <td className="py-2 font-space text-muted-foreground">₦{nairaCompact.format(m.promotion)}</td>
                <td className="py-2 text-right font-space font-medium text-foreground">₦{nairaCompact.format(m.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 font-space text-2xl font-bold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  )
}

function LegendRow({ color, label, pct }: { color: string; label: string; pct: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{pct}%</span>
    </div>
  )
}
