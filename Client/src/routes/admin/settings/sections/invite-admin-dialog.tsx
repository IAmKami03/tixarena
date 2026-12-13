import { useState } from 'react'
import { toast } from 'react-toastify'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useInviteAdmin } from '@/features/admin-settings/use-admin-settings'

const ROLE_LABELS: Record<'admin' | 'support', string> = { admin: 'Admin', support: 'Support' }

export function InviteAdminDialog() {
  const [open, setOpen] = useState(false)
  const [fullname, setFullname] = useState('')
  const [email, setEmail] = useState('')
  const [adminRole, setAdminRole] = useState<'admin' | 'support'>('support')
  const inviteAdmin = useInviteAdmin()

  const isValid = fullname.trim().length >= 2 && email.trim().includes('@')

  const handleInvite = () => {
    if (!isValid) return
    inviteAdmin.mutate(
      { fullname: fullname.trim(), email: email.trim(), adminRole },
      {
        onSuccess: () => {
          toast.success(`Invited ${fullname} — they'll get an email to set their password`)
          setOpen(false)
          setFullname('')
          setEmail('')
          setAdminRole('support')
        },
        onError: (error: Error) => toast.error(error.message),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>+ Invite admin</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite an admin</DialogTitle>
          <DialogDescription>They'll get an email to set their own password and log in — no temporary password to share.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div>
            <Label htmlFor="invite-name" className="text-xs tracking-wide text-muted-foreground uppercase">
              Full name
            </Label>
            <Input id="invite-name" className="mt-1.5" value={fullname} onChange={e => setFullname(e.target.value)} placeholder="e.g. Ada Okafor" />
          </div>
          <div>
            <Label htmlFor="invite-email" className="text-xs tracking-wide text-muted-foreground uppercase">
              Email
            </Label>
            <Input id="invite-email" type="email" className="mt-1.5" value={email} onChange={e => setEmail(e.target.value)} placeholder="ada@eventra.ng" />
          </div>
          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">Role</Label>
            <Select value={adminRole} onValueChange={value => setAdminRole(value as 'admin' | 'support')}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue>{ROLE_LABELS[adminRole]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin — full operational access, no Settings</SelectItem>
                <SelectItem value="support">Support — routine moderation only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="button" className="bg-brand-green text-white hover:bg-brand-green/90" disabled={!isValid} loading={inviteAdmin.isPending} onClick={handleInvite}>
            Send invite
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
