import { useState } from 'react'
import { Clock } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useOrganizerNotificationPreferences } from '@/features/organizer-settings/use-organizer-settings'
import { AccountBanner } from '@/components/organizer/account-banner'
import { OrganizationProfileForm } from './sections/organization-profile-form'
import { BankAccountCard } from './sections/bank-account-card'
import { NotificationPreferencesCard } from './sections/notification-preferences-card'

export default function OrganizerSettings() {
  const { user } = useCurrentUser()
  const { data: notificationPreferences } = useOrganizerNotificationPreferences()
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const profile = user?.organizerProfile

  return (
    <div className="mx-auto max-w-3xl">
      {!bannerDismissed && profile && <AccountBanner profile={profile} onDismiss={() => setBannerDismissed(true)} />}

      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">Account</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Your organization profile, bank account and verification.</p>

      {profile?.approvalStatus === 'pending' && (
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-brand-mint p-4">
          <Clock className="mt-0.5 size-4 shrink-0 text-brand-green" />
          <div>
            <p className="text-sm font-semibold text-brand-green">Under review</p>
            <p className="text-sm text-brand-green/80">
              We're checking your details, usually within a day. Free events can go live now.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6">
        <OrganizationProfileForm profile={profile} />
      </div>

      <BankAccountCard profile={profile} />
      <NotificationPreferencesCard preferences={notificationPreferences} />
    </div>
  )
}
