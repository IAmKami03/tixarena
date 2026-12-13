import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/ui/card'
import type { OrganizerOverview } from '@/features/organizer-overview/api'

const numberFormatter = new Intl.NumberFormat('en-NG')

// Cycles through these for however many ticket types exist — most events
// only ever show 2-4 tiers, matching the palette size to the Figma's
// Regular/VIP/Table example without hardcoding those specific names.
const SLICE_COLORS = ['var(--brand-green)', '#F59E0B', 'var(--foreground)', '#94A3B8', '#0EA5E9']

export function TicketsByTypeChart({ data, total }: { data: OrganizerOverview['ticketsByType']; total: number }) {
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-foreground">Tickets by type</p>

      {data.length === 0 ? (
        <div className="flex h-56 items-center justify-center text-center text-sm text-muted-foreground">
          No paid ticket sales yet
        </div>
      ) : (
        <>
          <div className="relative mt-2 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="count" nameKey="name" innerRadius={52} outerRadius={72} paddingAngle={2} strokeWidth={0}>
                  {data.map((entry, index) => (
                    <Cell key={`${entry.name}-${index}`} fill={SLICE_COLORS[index % SLICE_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="font-space text-xl font-bold text-foreground">{numberFormatter.format(total)}</p>
              <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Tickets</p>
            </div>
          </div>

          <ul className="mt-4 flex flex-col gap-2">
            {data.map((entry, index) => (
              <li key={`${entry.name}-${index}`} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-foreground">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: SLICE_COLORS[index % SLICE_COLORS.length] }} />
                  {entry.name}
                </span>
                <span className="font-space font-medium text-foreground">{entry.percentage}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}
