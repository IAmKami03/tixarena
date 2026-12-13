import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'react-toastify'
import ActionBtn from '@/components/ui/action-btn'
import { OtpInput } from '@/components/ui/otp-input'
import { authApi } from '@/features/auth/api'
import { primeCurrentUser } from '@/features/auth/use-auth'
import { organizerLandingPath } from '@/features/organizer-onboarding/use-organizer-onboarding'

export default function OrganizerVerifyEmail() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email') ?? ''
  const [otp, setOtp] = useState('')

  const verifyMutation = useMutation({
    mutationFn: () => authApi.verifyEmail({ email, otp }),
    onSuccess: ({ data, message }) => {
      primeCurrentUser(queryClient, data)
      toast.success(message)
      navigate(organizerLandingPath(data)) // verify-email also starts the session (see auth.controller.ts), so the user is signed in
    },
    onError: (err: Error) => {
      toast.error(err.message)
      setOtp('')
    },
  })

  const resendMutation = useMutation({
    mutationFn: () => authApi.resendOtp({ email }),
    onSuccess: ({ message }) => toast.success(message),
    onError: (err: Error) => toast.error(err.message),
  })

  if (!email) {
    return (
      <>
        <h1 className="mt-6 text-2xl font-bold text-foreground">Missing email</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          We couldn't tell which account to verify.{' '}
          <Link to="/organizer/auth/register" className="font-medium text-brand-green">
            Start over
          </Link>
          .
        </p>
      </>
    )
  }

  return (
    <>
      <Link to="/organizer/auth/register" className="mt-6 flex items-center gap-1 text-sm text-muted-foreground">
        ← Back to details
      </Link>

      <h1 className="mt-4 text-2xl font-bold text-foreground">Verify your email</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>. Enter it below to
        activate your account.
      </p>

      <form
        onSubmit={e => {
          e.preventDefault()
          verifyMutation.mutate()
        }}
        className="mt-6 flex flex-col gap-4"
      >
        <OtpInput value={otp} onChange={setOtp} autoFocus disabled={verifyMutation.isPending} />

        <ActionBtn
          text="Verify email"
          type="submit"
          loading={verifyMutation.isPending}
          disabled={otp.length !== 6}
          classname="w-full h-11 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </form>

      <div className="mt-5 rounded-xl border border-border p-4 text-sm">
        <p className="font-medium text-foreground">Didn't get the mail?</p>
        <p className="mt-1 text-muted-foreground">Check your spam folder or resend the code. Codes expire after 15 minutes.</p>
        <button
          type="button"
          onClick={() => resendMutation.mutate()}
          disabled={resendMutation.isPending}
          className="mt-3 font-medium text-brand-green disabled:opacity-50"
        >
          {resendMutation.isPending ? 'Sending…' : 'Resend code'}
        </button>
      </div>
    </>
  )
}
