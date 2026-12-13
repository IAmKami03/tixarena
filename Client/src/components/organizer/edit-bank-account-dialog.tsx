import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'react-toastify'
import { Landmark, Loader2, ShieldCheck } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import ActionBtn from '@/components/ui/action-btn'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useBanks, useResolveAccount, useSaveOrganizerProfile } from '@/features/organizer-onboarding/use-organizer-onboarding'
import type { OrganizerProfile } from '@/features/auth/api'

interface BankFormValues {
  bankCode: string
  accountNumber: string
}

/**
 * Settings' own "Add/Update bank account" action — separate from the
 * identically-shaped form in the onboarding wizard (routes/organizer/
 * onboarding/bank) on purpose. That wizard route is guarded to only be
 * reachable while onboarding is incomplete (see OrganizerOnboardingLayout);
 * an organizer who already has a bank account on file and is approved gets
 * redirected straight back out of it before they can even see the form.
 * This dialog calls the exact same PATCH /organizers/profile endpoint
 * directly, with no onboarding-status gate, so editing existing bank
 * details from Settings actually works.
 */
export function EditBankAccountDialog({
  profile,
  open,
  onOpenChange,
}: {
  profile: OrganizerProfile | undefined
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { data: banks, isLoading: banksLoading } = useBanks()
  const resolveAccount = useResolveAccount()
  const saveProfile = useSaveOrganizerProfile()

  // The last Paystack lookup, tagged with the details it was for. The name
  // and error below only count while they match what's typed now, so no
  // effect has to clear them, and a slow reply for old details is ignored.
  const [lookup, setLookup] = useState<{ key: string; accountName?: string; error?: string }>({ key: '' })

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BankFormValues>({
    defaultValues: {
      bankCode: profile?.bankCode ?? '',
      accountNumber: profile?.accountNumber ?? '',
    },
  })

  // useWatch is a hook, so (unlike the watch function) it lets the React
  // Compiler keep optimising this component.
  const bankCode = useWatch({ control, name: 'bankCode' })
  const accountNumber = useWatch({ control, name: 'accountNumber' })
  const detailsKey = `${bankCode}:${accountNumber}`
  // Unchanged saved details are already verified, so use the saved name.
  const isSavedDetails = bankCode === profile?.bankCode && accountNumber === profile?.accountNumber
  const accountName = isSavedDetails
    ? (profile?.accountName ?? '')
    : lookup.key === detailsKey
      ? (lookup.accountName ?? '')
      : ''
  const resolveError = !isSavedDetails && lookup.key === detailsKey ? (lookup.error ?? null) : null

  // Re-seed the form with the latest saved details every time the dialog
  // opens, so it doesn't show stale values from a previous open/close.
  useEffect(() => {
    if (!open) return
    reset({ bankCode: profile?.bankCode ?? '', accountNumber: profile?.accountNumber ?? '' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Same auto-resolve-on-complete behaviour as the onboarding form — but
  // skip it entirely if these are still exactly the already-saved details
  // (no need to re-verify an account that's already on file and unchanged).
  useEffect(() => {
    if (isSavedDetails) return
    if (!bankCode || accountNumber?.length !== 10) return

    const key = detailsKey
    const timeout = setTimeout(() => {
      resolveAccount.mutate(
        { bankCode, accountNumber },
        {
          onSuccess: ({ data }) => setLookup({ key, accountName: data.accountName }),
          onError: (err: Error) => setLookup({ key, error: err.message }),
        }
      )
    }, 500)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- resolveAccount is a fresh object each render
  }, [bankCode, accountNumber, detailsKey, isSavedDetails])

  const onSubmit = (data: BankFormValues) => {
    if (!accountName) {
      toast.error("We couldn't confirm this account yet — check the details and try again.")
      return
    }

    const bankName = banks?.find(bank => bank.code === data.bankCode)?.name

    saveProfile.mutate(
      { ...data, bankName, accountName },
      {
        onSuccess: () => {
          toast.success('Bank account updated')
          onOpenChange(false)
        },
        onError: (err: Error) => toast.error(err.message),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{profile?.accountNumber ? 'Update bank account' : 'Add bank account'}</DialogTitle>
          <DialogDescription>We verify it with Paystack. Needed to publish paid events and receive payouts.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">Account holder name</Label>
            <div className="relative mt-1.5">
              <Landmark className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                readOnly
                placeholder="As it appears on your account"
                value={accountName}
                className="pl-9"
                aria-busy={resolveAccount.isPending}
              />
              {resolveAccount.isPending && (
                <Loader2 className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
              )}
            </div>
            {resolveError && <p className="mt-1 text-xs text-destructive">{resolveError}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-xs tracking-wide text-muted-foreground uppercase">Bank</Label>
              <Controller
                name="bankCode"
                control={control}
                rules={{ required: false }}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={banksLoading}>
                    <SelectTrigger className="mt-1.5 w-full">
                      <SelectValue placeholder={banksLoading ? 'Loading banks…' : 'Select bank'}>
                        {(code: string) => banks?.find(bank => bank.code === code)?.name || 'Select bank'}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {banks?.map(bank => (
                        <SelectItem key={bank.code} value={bank.code}>
                          {bank.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label htmlFor="edit-bank-account-number" className="text-xs tracking-wide text-muted-foreground uppercase">
                Account number
              </Label>
              <Input
                id="edit-bank-account-number"
                inputMode="numeric"
                maxLength={10}
                placeholder="10 digits"
                className="mt-1.5"
                {...register('accountNumber', {
                  pattern: { value: /^\d{10}$/, message: 'Enter a 10-digit account number' },
                })}
              />
              {errors.accountNumber && <p className="mt-1 text-xs text-destructive">{errors.accountNumber.message}</p>}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-brand-mint p-4 text-sm text-brand-green">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            <p>We use Paystack to confirm your account name. Payouts land a few days after each event.</p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <ActionBtn text="Save" type="submit" loading={saveProfile.isPending} classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90" />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
