import { useNavigate } from 'react-router'
import { useMemo } from 'react'
import { MapPin, Monitor } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import LocationMap from '@/components/location-map'
import { cn } from '@/lib/utils'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useEventDraft } from '@/features/organizer-events/use-event-draft'
import { useWizardEventId, wizardStepPath } from '@/features/organizer-events/wizard-paths'

const PLATFORMS = ['Zoom', 'Google Meet', 'Microsoft Teams', 'YouTube Live', 'Instagram Live', 'Other']

export default function LocationStep() {
  const { eventId, isNew } = useWizardEventId()
  const navigate = useNavigate()
  const { draft, setDraft } = useEventDraft(eventId)

  const isValid = draft.isOnline
    ? draft.onlinePlatform && draft.onlineJoinLink.trim().startsWith('http')
    : draft.venueName.trim().length >= 2 && draft.venueAddress.trim().length >= 3 && draft.venueCity.trim().length >= 2

  // Debounced so the map (and its geocoding request under the hood) isn't
  // re-fired on every keystroke — only once typing pauses for a moment.
  const mapQuery = useMemo(
    () => [draft.venueName, draft.venueAddress, draft.venueCity, draft.venueState].filter(Boolean).join(', '),
    [draft.venueName, draft.venueAddress, draft.venueCity, draft.venueState]
  )
  const debouncedMapQuery = useDebouncedValue(mapQuery, 600)
  // Needs at least an address and a city to be worth geocoding — a bare
  // venue name alone (e.g. just "Muri Oriola Park" with nothing else typed
  // yet) is too ambiguous to drop a useful pin for.
  const hasEnoughForMap = draft.venueAddress.trim().length >= 3 && draft.venueCity.trim().length >= 2

  const handleContinue = () => {
    if (!isValid) return
    navigate(wizardStepPath(isNew, eventId, 'tickets'))
  }

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 3 of 6</p>
      <h2 className="mt-1 text-xl font-bold text-foreground">Where is it?</h2>
      <p className="mt-1 text-sm text-muted-foreground">A physical venue or an online event.</p>

      <div className="mt-6 inline-flex rounded-lg border border-border p-1">
        <button
          type="button"
          onClick={() => setDraft({ isOnline: false })}
          className={cn(
            'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium',
            !draft.isOnline ? 'bg-foreground text-background' : 'text-muted-foreground'
          )}
        >
          <MapPin className="size-4" />
          Physical Venue
        </button>
        <button
          type="button"
          onClick={() => setDraft({ isOnline: true })}
          className={cn(
            'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium',
            draft.isOnline ? 'bg-foreground text-background' : 'text-muted-foreground'
          )}
        >
          <Monitor className="size-4" />
          Online
        </button>
      </div>

      {draft.isOnline ? (
        <div className="mt-6 flex flex-col gap-4">
          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">Platform</Label>
            <Select value={draft.onlinePlatform} onValueChange={value => setDraft({ onlinePlatform: value as string })}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue placeholder="Select platform" />
              </SelectTrigger>
              <SelectContent>
                {PLATFORMS.map(p => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="joinLink" className="text-xs tracking-wide text-muted-foreground uppercase">
              Join link
            </Label>
            <Input
              id="joinLink"
              placeholder="https://…"
              className="mt-1.5"
              value={draft.onlineJoinLink}
              onChange={e => setDraft({ onlineJoinLink: e.target.value })}
            />
          </div>
          <p className="rounded-lg bg-brand-mint p-3 text-xs text-brand-green">
            The join link is only revealed to attendees after they RSVP or buy
          </p>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          <div>
            <Label htmlFor="venueName" className="text-xs tracking-wide text-muted-foreground uppercase">
              Venue name
            </Label>
            <Input
              id="venueName"
              placeholder="e.g Muri Oriola Park"
              className="mt-1.5"
              value={draft.venueName}
              onChange={e => setDraft({ venueName: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="address" className="text-xs tracking-wide text-muted-foreground uppercase">
              Address
            </Label>
            <Input
              id="address"
              placeholder="Street & area"
              className="mt-1.5"
              value={draft.venueAddress}
              onChange={e => setDraft({ venueAddress: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city" className="text-xs tracking-wide text-muted-foreground uppercase">
                City
              </Label>
              <Input
                id="city"
                placeholder="e.g Lagos"
                className="mt-1.5"
                value={draft.venueCity}
                onChange={e => setDraft({ venueCity: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="state" className="text-xs tracking-wide text-muted-foreground uppercase">
                State <span className="normal-case text-muted-foreground/70">(optional)</span>
              </Label>
              <Input
                id="state"
                placeholder="e.g Lagos State"
                className="mt-1.5"
                value={draft.venueState}
                onChange={e => setDraft({ venueState: e.target.value })}
              />
            </div>
          </div>

          {hasEnoughForMap ? (
            <LocationMap
              key={debouncedMapQuery}
              name={draft.venueName || 'Event venue'}
              address={[draft.venueAddress, draft.venueCity, draft.venueState].filter(Boolean).join(', ')}
              mapQuery={debouncedMapQuery}
              aspectClassName="aspect-video"
              cardClassName="hidden"
            />
          ) : (
            <div className="flex h-32 items-center justify-center rounded-xl bg-brand-mint text-sm text-brand-green">
              <MapPin className="mr-2 size-4" />
              Enter an address and city to see the map
            </div>
          )}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => navigate(wizardStepPath(isNew, eventId, 'basic'))}>
          ← Back
        </Button>
        <ActionBtn
          text="Continue →"
          onClick={handleContinue}
          disabled={!isValid}
          classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </div>
    </>
  )
}
