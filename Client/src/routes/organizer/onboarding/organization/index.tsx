import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { z } from 'zod'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useCategories } from '@/features/events/use-events'
import { useSaveOrganizerProfile } from '@/features/organizer-onboarding/use-organizer-onboarding'
import { NIGERIAN_CITIES } from '@/lib/nigerian-cities'

const organizationSchema = z.object({
  businessName: z.string({ message: 'Complete this field to continue' }).min(2, { message: 'Enter your organization name' }),
  category: z.string({ message: 'Choose a category' }).min(1, { message: 'Choose a category' }),
  city: z.string({ message: 'Choose a city' }).min(1, { message: 'Choose a city' }),
  contactPhone: z.string({ message: 'Complete this field to continue' }).min(7, { message: 'Enter a valid phone number' }),
  publicEmail: z.email({ message: 'Enter a valid email address' }),
  bio: z.string({ message: 'Add a short bio' }).min(10, { message: 'Bio must be at least 10 characters' }).max(280),
})

type OrganizationSchemaType = z.infer<typeof organizationSchema>

export default function OnboardingOrganization() {
  const navigate = useNavigate()
  const { user } = useCurrentUser()
  const { data: categories } = useCategories()
  const saveProfile = useSaveOrganizerProfile()
  const profile = user?.organizerProfile

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OrganizationSchemaType>({
    resolver: zodResolver(organizationSchema),
    mode: 'onBlur',
    values: {
      businessName: profile?.businessName ?? '',
      category: profile?.category ?? '',
      city: profile?.city ?? '',
      contactPhone: profile?.contactPhone ?? '',
      publicEmail: profile?.publicEmail ?? user?.email ?? '',
      bio: profile?.bio ?? '',
    },
  })

  const onSubmit = (data: OrganizationSchemaType) => {
    saveProfile.mutate(data, {
      onSuccess: () => navigate('/organizer/onboarding/bank'),
      onError: (err: Error) => toast.error(err.message),
    })
  }

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 1 of 4</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">About your organization</h1>
      <p className="mt-1 text-sm text-muted-foreground">This is what attendees see on your events and profile.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-4">
        <div>
          <Label htmlFor="businessName" className="text-xs tracking-wide text-muted-foreground uppercase">
            Organization name
          </Label>
          <Input id="businessName" placeholder="Lagos Live Co." className="mt-1.5" {...register('businessName')} />
          {errors.businessName && <p className="mt-1 text-xs text-destructive">{errors.businessName.message}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">Category</Label>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="mt-1.5 w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map(category => (
                      <SelectItem key={category._id} value={category.name}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.category && <p className="mt-1 text-xs text-destructive">{errors.category.message}</p>}
          </div>

          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">City</Label>
            <Controller
              name="city"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="mt-1.5 w-full">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {NIGERIAN_CITIES.map(city => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.city && <p className="mt-1 text-xs text-destructive">{errors.city.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="contactPhone" className="text-xs tracking-wide text-muted-foreground uppercase">
              Contact phone
            </Label>
            <Input id="contactPhone" placeholder="+234800 000 0000" className="mt-1.5" {...register('contactPhone')} />
            {errors.contactPhone && <p className="mt-1 text-xs text-destructive">{errors.contactPhone.message}</p>}
          </div>

          <div>
            <Label htmlFor="publicEmail" className="text-xs tracking-wide text-muted-foreground uppercase">
              Public email
            </Label>
            <Input id="publicEmail" type="email" placeholder="hello@lagoslive.ng" className="mt-1.5" {...register('publicEmail')} />
            {errors.publicEmail && <p className="mt-1 text-xs text-destructive">{errors.publicEmail.message}</p>}
          </div>
        </div>

        <div>
          <Label htmlFor="bio" className="text-xs tracking-wide text-muted-foreground uppercase">
            Short bio
          </Label>
          <Textarea
            id="bio"
            placeholder="Lagos's home for unforgettable live music."
            className="mt-1.5"
            rows={3}
            {...register('bio')}
          />
          {errors.bio && <p className="mt-1 text-xs text-destructive">{errors.bio.message}</p>}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            ← Back
          </Button>
          <ActionBtn
            text="Continue →"
            type="submit"
            loading={saveProfile.isPending}
            classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
          />
        </div>
      </form>
    </>
  )
}
