import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { AdminOverview, AdminRevenuePeriod } from '@/features/admin-overview/api'

const nairaCompact = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 })

const PERIODS: { value: AdminRevenuePeriod; label: string }[] = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '12m', label: '12M' },
]

/**
 * Same visual pattern as organizer/overview/sections/revenue-chart.tsx —
 * kept as a separate component rather than a shared one since the two
 * differ on more than styling: this one shows the platform's commission +
 * promotion revenue across every organizer, uses a 12-month bucket instead
 * of a 1-month one, and its period lives in the URL-less local state here
 * rather than being wired through a shared RevenuePeriod type the
 * organizer side doesn't need to know about.
 */
export function PlatformRevenueChart({
  data,
  period,
  onPeriodChange,
  revenue,
  changePct,
}: {
  data: AdminOverview['revenueSeries']
  period: AdminRevenuePeriod
  onPeriodChange: (period: AdminRevenuePeriod) => void
  revenue: number
  changePct: number | null
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">Platform Revenue</p>
          <div className="mt-2 flex items-center gap-2">
            <p className="font-space text-2xl font-bold text-foreground">₦{nairaCompact.format(revenue)}</p>
            {changePct !== null && (
              <span className={cn('rounded-full bg-brand-mint px-2 py-0.5 text-xs font-medium', changePct >= 0 ? 'text-brand-green' : 'text-destructive')}>
                {changePct >= 0 ? '+' : ''}
                {changePct}% vs last month
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Commission (5%) + promotion fees</p>
        </div>

        <div className="flex gap-1 rounded-lg bg-muted p-0.5">
          {PERIODS.map(p => (
            <button
              key={p.value}
              type="button"
              onClick={() => onPeriodChange(p.value)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium',
                period === p.value ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="platformRevenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--brand-green)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--brand-green)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              axisLine={false}
              tickLine={false}
              padding={{ left: 12, right: 12 }}
            />
            <YAxis
              tickFormatter={value => `₦${nairaCompact.format(value)}`}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              axisLine={false}
              tickLine={false}
              width={52}
            />
            <Tooltip
              cursor={{ stroke: 'var(--brand-green)', strokeWidth: 1, strokeDasharray: '4 4' }}
              formatter={(value: number) => [`₦${value.toLocaleString('en-NG')}`, 'Revenue']}
              contentStyle={{
                fontSize: 12,
                borderRadius: 10,
                border: '1px solid var(--border)',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                padding: '8px 12px',
              }}
              labelStyle={{ fontWeight: 600, marginBottom: 2 }}
            />
            <Area
              type="natural"
              dataKey="amount"
              stroke="var(--brand-green)"
              strokeWidth={2.5}
              fill="url(#platformRevenueFill)"
              dot={false}
              activeDot={{ r: 5, strokeWidth: 2, stroke: 'var(--background)', fill: 'var(--brand-green)' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
