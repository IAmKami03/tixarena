import { cn } from '@/lib/utils'
import type { AttendeeStatusFilter } from '@/features/organizer-attendees/api'

const OPTIONS: { value: AttendeeStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'checked_in', label: 'Checked in' },
  { value: 'not_in', label: 'Not in' },
]

export function StatusFilter({ value, onChange }: { value: AttendeeStatusFilter; onChange: (value: AttendeeStatusFilter) => void }) {
  return (
    <div className="flex items-center gap-1.5">
      {OPTIONS.map(option => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            'h-8 rounded-lg px-3 text-sm font-medium transition-colors',
            value === option.value ? 'bg-brand-green text-white' : 'border border-border text-foreground hover:bg-muted'
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
