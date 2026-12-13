import { useState } from 'react'
import { toast } from 'react-toastify'
import { Loader2, ShieldAlert } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  useAdminSettings,
  useResendAdminInvite,
  useRevokeAdminInvite,
  useUpdateAdminRole,
  useUpdateAdminSettings,
} from '@/features/admin-settings/use-admin-settings'
import { useAdminPermissions } from '@/features/admin-settings/use-admin-permissions'
import { useCurrentUser } from '@/features/auth/use-auth'
import { InviteAdminDialog } from './sections/invite-admin-dialog'

const ROLE_LABELS: Record<string, string> = { owner: 'Owner', admin: 'Admin', support: 'Support' }

export default function AdminSettings() {
  const { data: settings, isLoading } = useAdminSettings()
  const updateSettings = useUpdateAdminSettings()
  const updateAdminRole = useUpdateAdminRole()
  const resendInvite = useResendAdminInvite()
  const revokeInvite = useRevokeAdminInvite()
  const { user: currentUser } = useCurrentUser()
  const { canManageSettings } = useAdminPermissions()

  const [commissionRateOverride, setCommissionRateOverride] = useState<string | null>(null)

  const handleResendInvite = (adminId: string) => {
    resendInvite.mutate(adminId, {
      onSuccess: () => toast.success('Invite resent'),
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleRevokeInvite = (adminId: string, name: string) => {
    if (!window.confirm(`Revoke the invite for ${name}? This deletes the account — they'll need a fresh invite to join.`)) return
    revokeInvite.mutate(adminId, {
      onSuccess: () => toast.success('Invite revoked'),
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleSaveCommission = () => {
    const value = Number(commissionRate)
    if (Number.isNaN(value) || value < 0 || value > 100) {
      toast.error('Enter a commission rate between 0 and 100')
      return
    }
    updateSettings.mutate({ commissionRatePercent: value }, { onSuccess: () => toast.success('Commission rate updated') })
  }

  const handleToggle = (key: 'autoApproveEvents' | 'autoApprovePromotions' | 'maintenanceMode', value: boolean) => {
    updateSettings.mutate({ [key]: value }, { onError: (error: Error) => toast.error(error.message) })
  }

  const handlePayoutHoldChange = (value: string) => {
    updateSettings.mutate({ payoutHoldDays: Number(value) }, { onError: (error: Error) => toast.error(error.message) })
  }

  const handleRoleChange = (adminId: string, adminRole: 'owner' | 'admin' | 'support') => {
    updateAdminRole.mutate(
      { id: adminId, adminRole },
      { onSuccess: () => toast.success('Role updated'), onError: (error: Error) => toast.error(error.message) }
    )
  }

  if (isLoading || !settings) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // The server enforces this via requireAdminTier('owner') on every
  // Settings route — this is just so an admin/support tier who somehow
  // lands here (e.g. a stale link) sees a clear message instead of a wall
  // of 403 toasts as every mutation on the page fails.
  if (!canManageSettings) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-2 py-16 text-center">
        <ShieldAlert className="size-6 text-muted-foreground/40" />
        <p className="text-sm font-medium text-foreground">Owner access required</p>
        <p className="text-xs text-muted-foreground">Settings — commission rate, platform rules, and admin roles — are restricted to the account owner.</p>
      </div>
    )
  }

  const commissionRate = commissionRateOverride ?? String(settings.commissionRatePercent)

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Platform</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Commission, platform rules, and admin team.</p>

      <Card className="mt-5 p-5">
        <p className="text-sm font-semibold text-foreground">Commission rate</p>
        <div className="mt-3 flex items-end gap-2">
          <div>
            <Label htmlFor="commission" className="text-xs tracking-wide text-muted-foreground uppercase">
              Platform fee (%)
            </Label>
            <Input
              id="commission"
              type="number"
              min={0}
              max={100}
              className="mt-1.5 w-32"
              value={commissionRate}
              onChange={e => setCommissionRateOverride(e.target.value)}
            />
          </div>
          <Button type="button" className="bg-brand-green text-white hover:bg-brand-green/90" loading={updateSettings.isPending} onClick={handleSaveCommission}>
            Save
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Applied to every paid ticket at checkout. Changing this only affects events created after the change — events already live keep the rate
          they were created with.
        </p>
      </Card>

      <Card className="mt-4 p-5">
        <p className="text-sm font-semibold text-foreground">Platform configuration</p>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">Currency</Label>
            <Select value={settings.currency} onValueChange={value => updateSettings.mutate({ currency: value as string })}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue>{settings.currency === 'NGN' ? 'Naira (₦)' : settings.currency}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NGN">Naira (₦)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">Payout hold after events</Label>
            <Select value={String(settings.payoutHoldDays)} onValueChange={value => handlePayoutHoldChange(value as string)}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue>{settings.payoutHoldDays} Days</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {[1, 3, 5, 7, 14].map(days => (
                  <SelectItem key={days} value={String(days)}>
                    {days} {days === 1 ? 'Day' : 'Days'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex flex-col divide-y divide-border">
          <ToggleRow
            label="Auto-approve events"
            description="Skip manual review and publish events instantly"
            checked={settings.autoApproveEvents}
            onCheckedChange={checked => handleToggle('autoApproveEvents', checked)}
          />
          <ToggleRow
            label="Auto-approve promotions"
            description="Publish paid promotions without review"
            checked={settings.autoApprovePromotions}
            onCheckedChange={checked => handleToggle('autoApprovePromotions', checked)}
          />
          <ToggleRow
            label="Maintenance mode"
            description="Show a maintenance page to all users"
            checked={settings.maintenanceMode}
            onCheckedChange={checked => handleToggle('maintenanceMode', checked)}
          />
        </div>
      </Card>

      <Card className="mt-4 p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Admin, teams & roles</p>
          <InviteAdminDialog />
        </div>

        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <th className="py-2">Name</th>
              <th className="py-2">Email</th>
              <th className="py-2">Role</th>
              <th className="py-2 text-right" />
            </tr>
          </thead>
          <tbody>
            {settings.admins.map(admin => {
              const isSelf = admin._id === currentUser?._id
              const isOwner = admin.adminRole === 'owner'
              return (
                <tr key={admin._id} className="border-b border-border last:border-0">
                  <td className="py-2 text-foreground">
                    {admin.fullname}
                    {isSelf && <span className="ml-1 text-xs text-muted-foreground">(you)</span>}
                  </td>
                  <td className="py-2 text-muted-foreground">{admin.email}</td>
                  <td className="py-2">
                    <div className="flex items-center gap-2">
                      {isOwner ? (
                        <span className="text-xs font-semibold text-brand-green">● OWNER</span>
                      ) : (
                        <Select value={admin.adminRole} onValueChange={value => handleRoleChange(admin._id, value as 'admin' | 'support')}>
                          <SelectTrigger className="w-28">
                            <SelectValue>{ROLE_LABELS[admin.adminRole]}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="support">Support</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                      {admin.isPending && <Badge className="bg-amber-100 text-amber-700">PENDING</Badge>}
                    </div>
                  </td>
                  <td className="py-2 text-right">
                    {admin.isPending && (
                      <div className="flex justify-end gap-2">
                        <Button type="button" size="sm" variant="outline" loading={resendInvite.isPending} onClick={() => handleResendInvite(admin._id)}>
                          Resend
                        </Button>
                        <Button type="button" size="sm" variant="destructive" loading={revokeInvite.isPending} onClick={() => handleRevokeInvite(admin._id, admin.fullname)}>
                          Revoke
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-muted-foreground">
          Support can approve/reject events, organizers, promotions, and refunds. Admin adds releasing payouts, removing events, and suspending
          accounts. Only the Owner can change these settings or manage other admins.
        </p>
      </Card>
    </div>
  )
}

function ToggleRow({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <label className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  )
}
