import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { Landmark, Loader2, ShieldCheck } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useBanks, useResolveAccount, useSaveOrganizerProfile } from '@/features/organizer-onboarding/use-organizer-onboarding'

interface BankFormValues {
  bankCode: string
  accountNumber: string
}

export default function OnboardingBank() {
  const navigate = useNavigate()
  const { user } = useCurrentUser()
  const profile = user?.organizerProfile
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
  const accountName = lookup.key === detailsKey ? (lookup.accountName ?? '') : ''
  const resolveError = lookup.key === detailsKey ? (lookup.error ?? null) : null

  // Auto-resolve as soon as both fields look complete — this is what
  // "we verify it with paystack" means in practice: the account holder
  // name is never typed by hand, only ever confirmed by Paystack.
  useEffect(() => {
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
  }, [bankCode, accountNumber, detailsKey])

  const onSubmit = (data: BankFormValues) => {
    if (!accountName) {
      toast.error("We couldn't confirm this account yet — check the details and try again.")
      return
    }

    const bankName = banks?.find(bank => bank.code === data.bankCode)?.name

    saveProfile.mutate(
      { ...data, bankName, accountName },
      {
        onSuccess: () => navigate('/organizer/onboarding/verification'),
        onError: (err: Error) => toast.error(err.message),
      }
    )
  }

  const handleSkip = () => navigate('/organizer/onboarding/verification')

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 2 of 4</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Where should we send your money ?</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Add the bank account for your payouts; we verify it with paystack. You need this to publish paid events and
        receive payouts. Free events can go live without it.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-4">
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
            <Label htmlFor="accountNumber" className="text-xs tracking-wide text-muted-foreground uppercase">
              Account number
            </Label>
            <Input
              id="accountNumber"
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

        <div className="mt-4 flex items-center justify-between">
          <Button type="button" variant="outline" onClick={() => navigate('/organizer/onboarding/organization')}>
            ← Back
          </Button>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={handleSkip}>
              Skip for now
            </Button>
            <ActionBtn
              text="Continue →"
              type="submit"
              loading={saveProfile.isPending}
              classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
            />
          </div>
        </div>
      </form>
    </>
  )
}
