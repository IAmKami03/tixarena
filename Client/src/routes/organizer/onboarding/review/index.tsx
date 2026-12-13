import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { Building2, FileCheck2, Landmark, Mail, Tag } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useSubmitOrganizerProfile } from '@/features/organizer-onboarding/use-organizer-onboarding'

export default function OnboardingReview() {
  const navigate = useNavigate()
  const { user } = useCurrentUser()
  const profile = user?.organizerProfile
  const submitProfile = useSubmitOrganizerProfile()
  const [agreed, setAgreed] = useState(profile?.agreedToTerms ?? false)

  const onSubmit = () => {
    if (!agreed) {
      toast.error("You must agree to Eventra's Organizer Terms and Payout Policy")
      return
    }

    submitProfile.mutate(
      { agreedToTerms: true },
      {
        onSuccess: () => navigate('/organizer/onboarding/success'),
        onError: (err: Error) => toast.error(err.message),
      }
    )
  }

  const bankAccountSummary =
    profile?.accountNumber && profile?.bankName ? `${profile.bankName} •••• ${profile.accountNumber.slice(-4)}` : null

  const documentsUploadedCount = [profile?.cacCertificateUrl, profile?.directorIdUrl, profile?.proofOfAddressUrl].filter(Boolean).length

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 4 of 4</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Review & submit</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        We'll review your details and approve your account, usually within a day. You can start building events right
        away.
      </p>

      <div className="mt-6 divide-y divide-border rounded-xl border border-border">
        <ReviewRow icon={Building2} label="Organization" value={`${profile?.businessName ?? '—'} - ${profile?.city ?? '—'}`} />
        <ReviewRow icon={Tag} label="Category" value={profile?.category ?? '—'} />
        <ReviewRow icon={Mail} label="Contact" value={profile?.publicEmail ?? '—'} />
        <ReviewRow
          icon={Landmark}
          label="Bank account"
          value={bankAccountSummary ?? 'Not added yet (you can add it later in settings)'}
        />
        <ReviewRow icon={FileCheck2} label="Documents" value={documentsUploadedCount > 0 ? `${documentsUploadedCount} of 3 uploaded` : 'None uploaded (optional)'} />
      </div>

      <label className="mt-6 flex items-start gap-2 rounded-xl bg-brand-mint p-4 text-sm text-brand-green">
        <Checkbox checked={agreed} onCheckedChange={checked => setAgreed(checked === true)} className="mt-0.5" />
        <span>
          I agree to Eventra's{' '}
          <Link to="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            Terms of Service
          </Link>{' '}
          — including the organizer fees and payout terms in Section 5.
        </span>
      </label>

      <div className="mt-6 flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => navigate('/organizer/onboarding/verification')}>
          ← Back
        </Button>
        <ActionBtn
          text="Submit for review →"
          type="button"
          onClick={onSubmit}
          loading={submitProfile.isPending}
          disabled={!agreed}
          classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </div>
    </>
  )
}

function ReviewRow({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  )
}
