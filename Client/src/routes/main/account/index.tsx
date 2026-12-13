import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { Camera, ChevronRight, Loader2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { FormBox } from '@/components/ui/form-box'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import ActionBtn from '@/components/ui/action-btn'
import { useCurrentUser, useLogout, useUpdateProfile, useUploadAvatar } from '@/features/auth/use-auth'
import type { NotificationPreferences } from '@/features/auth/api'
import { profileFormSchema, type ProfileFormSchemaType } from '@/routes/main/account/schema'

const NOTIFICATION_ROWS: { key: keyof NotificationPreferences; label: string; description: string }[] = [
  { key: 'eventReminders', label: 'Event reminders', description: "A nudge before events you're attending" },
  { key: 'weeklyPicks', label: 'Weekly picks', description: 'The best events near you, once a week' },
  { key: 'organizerUpdates', label: 'Organizer updates', description: 'News from organizer you follow' },
]

// Fallback used when a user document predates the notificationPreferences
// field (or a specific key within it) being added. Matches the schema
// defaults on the backend.
const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  eventReminders: true,
  weeklyPicks: true,
  organizerUpdates: false,
}

const memberSinceFormatter = new Intl.DateTimeFormat('en-NG', { month: 'short', year: 'numeric' })

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'U'
}

export default function Account() {
  const navigate = useNavigate()
  const { user, isLoading } = useCurrentUser()
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const logoutMutation = useLogout()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormSchemaType>({
    resolver: zodResolver(profileFormSchema),
    mode: 'onBlur',
  })

  // Form only knows the user's data once the /auth/me query resolves —
  // reset() re-seeds it at that point instead of trying to set defaultValues
  // before the data exists.
  useEffect(() => {
    if (user) {
      reset({ fullname: user.fullname, phone: user.phone, city: user.city ?? '' })
    }
  }, [user, reset])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!user) {
    navigate('/auth/login')
    return null
  }

  const handleSave = (data: ProfileFormSchemaType) => {
    updateProfile.mutate(
      { fullname: data.fullname, phone: data.phone, city: data.city?.trim() || undefined },
      {
        onSuccess: () => toast.success('Profile updated'),
        onError: (err: Error) => toast.error(err.message),
      }
    )
  }

  const handleAvatarPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow picking the same file again later
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }

    uploadAvatar.mutate(file, {
      onSuccess: () => toast.success('Profile photo updated'),
      onError: (err: Error) => toast.error(err.message),
    })
  }

  const handleToggle = (key: keyof NotificationPreferences, value: boolean) => {
    updateProfile.mutate(
      { notificationPreferences: { [key]: value } },
      { onError: (err: Error) => toast.error(err.message) }
    )
  }

  const handleSignOut = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success('Signed out')
        navigate('/')
      },
    })
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— Account</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-foreground">Profile &amp; Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Update your details, passwords, and how we reach you.</p>

      <Card className="mt-6 flex-row items-center justify-between gap-4 bg-brand-mint/40 p-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar className="size-14">
              <AvatarImage src={user.avatarUrl} alt={user.fullname} />
              <AvatarFallback className="bg-foreground text-lg text-background">{initialsFromName(user.fullname)}</AvatarFallback>
            </Avatar>
            <button
              type="button"
              aria-label="Change profile photo"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadAvatar.isPending}
              className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-2 border-background bg-foreground text-background"
            >
              {uploadAvatar.isPending ? <Loader2 className="size-3 animate-spin" /> : <Camera className="size-3" />}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarPick}
            />
          </div>
          <div>
            <p className="font-semibold text-foreground">{user.fullname}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <p className="hidden shrink-0 text-xs font-medium tracking-wide text-muted-foreground uppercase sm:block">
          Member since {memberSinceFormatter.format(new Date(user.createdAt))}
        </p>
      </Card>

      <Card className="mt-6 gap-5 p-5">
        <h2 className="font-bold text-foreground">Personal Information</h2>

        <form onSubmit={handleSubmit(handleSave)} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormBox
              label="Full Name"
              type="text"
              id="fullname"
              placeholder="eg. Wale Gbadebo"
              register={register}
              errors={errors.fullname}
              name="fullname"
            />
            <FormBox
              label="Phone"
              type="tel"
              id="phone"
              placeholder="eg. 09800000000"
              register={register}
              errors={errors.phone}
              name="phone"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="email" className="text-sm">
                Email
              </Label>
              <Input id="email" value={user.email} disabled className="mt-2" />
              <p className="mt-1 text-xs text-muted-foreground">Contact support to change your email</p>
            </div>
            <FormBox
              label="City"
              type="text"
              id="city"
              placeholder="eg. Lagos"
              register={register}
              errors={errors.city}
              name="city"
            />
          </div>

          <ActionBtn
            text="Save changes"
            type="submit"
            loading={updateProfile.isPending}
            classname="w-fit bg-brand-green text-white hover:bg-brand-green/90"
          />
        </form>
      </Card>

      <Card className="mt-6 gap-1 p-5">
        <h2 className="font-bold text-foreground">Email notifications</h2>

        <div className="flex flex-col divide-y divide-border">
          {NOTIFICATION_ROWS.map(row => (
            <div key={row.key} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-sm font-medium text-foreground">{row.label}</p>
                <p className="text-xs text-muted-foreground">{row.description}</p>
              </div>
              <Switch
                checked={
                  user.notificationPreferences?.[row.key] ?? DEFAULT_NOTIFICATION_PREFERENCES[row.key]
                }
                onCheckedChange={checked => handleToggle(row.key, checked)}
              />
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => toast.info('Order history page is coming soon')}
            className="flex items-center gap-1 text-sm font-medium text-brand-green hover:underline"
          >
            View order history <ChevronRight className="size-3.5" />
          </button>
          <ActionBtn
            text="Sign out"
            type="button"
            onClick={handleSignOut}
            classname="border border-destructive/40 bg-transparent text-destructive hover:bg-destructive/5"
          />
        </div>
      </Card>
    </div>
  )
}