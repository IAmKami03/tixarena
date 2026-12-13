export function StatPills({ total, checkedIn, notIn }: { total: number; checkedIn: number; notIn: number }) {
  return (
    <div className="flex items-center gap-2">
      <Pill label="Total" value={total} />
      <Pill label="Checked in" value={checkedIn} />
      <Pill label="Not in" value={notIn} />
    </div>
  )
}

function Pill({ label, value }: { label: string; value: number }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground">
      {label} <span className="font-semibold text-foreground">{value}</span>
    </span>
  )
}
