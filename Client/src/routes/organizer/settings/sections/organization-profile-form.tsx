import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { OrganizerProfile } from '@/features/auth/api'
import { useSaveOrganizerProfile } from '@/features/organizer-onboarding/use-organizer-onboarding'

interface FormValues {
  businessName: string
  city: string
  publicEmail: string
  contactPhone: string
}

export function OrganizationProfileForm({ profile }: { profile: OrganizerProfile | undefined }) {
  const saveProfile = useSaveOrganizerProfile()

  const { register, handleSubmit } = useForm<FormValues>({
    values: {
      businessName: profile?.businessName ?? '',
      city: profile?.city ?? '',
      publicEmail: profile?.publicEmail ?? '',
      contactPhone: profile?.contactPhone ?? '',
    },
  })

  const onSubmit = (data: FormValues) => {
    saveProfile.mutate(data, {
      onSuccess: () => toast.success('Settings saved'),
      onError: (err: Error) => toast.error(err.message),
    })
  }

  return (
    <Card className="gap-4 p-5">
      <p className="text-sm font-semibold text-foreground">Organization profile</p>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="businessName" className="text-xs tracking-wide text-muted-foreground uppercase">
              Organization name
            </Label>
            <Input id="businessName" placeholder="Lagos Live Co." className="mt-1.5" {...register('businessName')} />
          </div>
          <div>
            <Label htmlFor="city" className="text-xs tracking-wide text-muted-foreground uppercase">
              City
            </Label>
            <Input id="city" placeholder="Lagos" className="mt-1.5" {...register('city')} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="publicEmail" className="text-xs tracking-wide text-muted-foreground uppercase">
              Public email
            </Label>
            <Input id="publicEmail" type="email" placeholder="hello@lagoslive.ng" className="mt-1.5" {...register('publicEmail')} />
          </div>
          <div>
            <Label htmlFor="contactPhone" className="text-xs tracking-wide text-muted-foreground uppercase">
              Phone
            </Label>
            <Input id="contactPhone" placeholder="+234 800 000 0000" className="mt-1.5" {...register('contactPhone')} />
          </div>
        </div>

        <Button type="submit" disabled={saveProfile.isPending} className="w-fit bg-brand-green text-white hover:bg-brand-green/90">
          {saveProfile.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </form>
    </Card>
  )
}
