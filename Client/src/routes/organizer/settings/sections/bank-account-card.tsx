import { useState } from 'react'
import { Landmark } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EditBankAccountDialog } from '@/components/organizer/edit-bank-account-dialog'
import type { OrganizerProfile } from '@/features/auth/api'

export function BankAccountCard({ profile }: { profile: OrganizerProfile | undefined }) {
  const hasBank = Boolean(profile?.accountNumber && profile?.bankName)
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <Card className="mt-6 gap-4 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Bank account & payouts</p>
        <Badge className={hasBank ? 'bg-brand-mint text-brand-green' : 'bg-muted text-muted-foreground'}>
          {hasBank ? 'Added' : 'Not added'}
        </Badge>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-3">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Landmark className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">
              {hasBank ? `${profile!.bankName} ....${profile!.accountNumber!.slice(-4)}` : 'No bank account yet'}
            </p>
            <p className="text-xs text-muted-foreground">
              {hasBank ? profile?.accountName : 'Required for paid events & payouts'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="flex h-9 shrink-0 items-center rounded-lg bg-brand-green px-3.5 text-sm font-medium text-white hover:bg-brand-green/90"
        >
          {hasBank ? 'Update bank account' : 'Add bank account'}
        </button>
      </div>

      <EditBankAccountDialog profile={profile} open={dialogOpen} onOpenChange={setDialogOpen} />
    </Card>
  )
}
