import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ApiMyEvent } from '@/features/organizer-events/types'

/**
 * The "EVENT" dropdown shared by Attendees, Check-in and Promotions —
 * picks which of the organizer's events the rest of the page scopes to.
 */
export function EventSelector({
  events,
  value,
  onChange,
}: {
  events: ApiMyEvent[] | undefined
  value: string | undefined
  onChange: (eventId: string) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Event</span>
      <Select value={value} onValueChange={(newValue: unknown) => onChange(newValue as string)}>
        <SelectTrigger className="min-w-56">
          {/* Base UI's <Select.Value> renders the raw `value` (the event
              _id) unless told otherwise — the children-as-function form
              resolves it to the matching event's title instead. */}
          <SelectValue placeholder="Choose an event">
            {(eventId: string) => events?.find(e => e._id === eventId)?.title || 'Untitled event'}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {events?.map(event => (
            <SelectItem key={event._id} value={event._id}>
              {event.title || 'Untitled event'}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
