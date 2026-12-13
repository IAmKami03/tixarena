import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import type { OrganizerNotificationPreferences } from '@/features/organizer-settings/api'
import { useUpdateOrganizerNotificationPreferences } from '@/features/organizer-settings/use-organizer-settings'

const TOGGLES: { key: keyof OrganizerNotificationPreferences; label: string; description: string }[] = [
  { key: 'newSalesRsvps', label: 'New ticket sales & RSVPs', description: 'Email me when someone buys or reserves' },
  { key: 'dailySalesSummary', label: 'Daily sales summary', description: "A recap of each event's performance" },
  { key: 'payoutConfirmations', label: 'Payout confirmations', description: 'When money lands in your account' },
  { key: 'eventApprovals', label: 'Event approvals', description: 'When an admin approves or rejects an event' },
]

export function NotificationPreferencesCard({ preferences }: { preferences: OrganizerNotificationPreferences | undefined }) {
  const updatePreferences = useUpdateOrganizerNotificationPreferences()

  return (
    <Card className="mt-6 gap-1 p-5">
      <p className="mb-3 text-sm font-semibold text-foreground">Notifications</p>
      <div className="divide-y divide-border">
        {TOGGLES.map(toggle => (
          <div key={toggle.key} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">{toggle.label}</p>
              <p className="text-xs text-muted-foreground">{toggle.description}</p>
            </div>
            <Switch
              checked={preferences?.[toggle.key] ?? false}
              disabled={!preferences}
              onCheckedChange={checked => updatePreferences.mutate({ [toggle.key]: checked })}
            />
          </div>
        ))}
      </div>
    </Card>
  )
}
