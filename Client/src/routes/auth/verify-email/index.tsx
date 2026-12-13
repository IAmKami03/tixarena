import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'react-toastify'
import ActionBtn from '@/components/ui/action-btn'
import { OtpInput } from '@/components/ui/otp-input'
import { Logo } from '@/components/logo'
import { authApi } from '@/features/auth/api'
import { primeCurrentUser } from '@/features/auth/use-auth'

export default function VerifyEmail() {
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
      navigate('/') // verify-email also starts the session (see auth.controller.ts), so the user is signed in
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
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-foreground">Missing email</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          We couldn't tell which account to verify.{' '}
          <Link to="/auth/register" className="font-medium text-brand-green">
            Start over
          </Link>
          .
        </p>
      </>
    )
  }

  return (
    <>
      <Logo />

      <h1 className="mt-6 text-2xl font-bold text-foreground">Verify your email</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Enter the 6-digit code we sent to <span className="font-medium text-foreground">{email}</span>. It expires in
        15 minutes.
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
          text="Verify Email"
          type="submit"
          loading={verifyMutation.isPending}
          disabled={otp.length !== 6}
          classname="w-full h-11 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Didn't get it?{' '}
        <button
          type="button"
          onClick={() => resendMutation.mutate()}
          disabled={resendMutation.isPending}
          className="font-medium text-brand-green disabled:opacity-50"
        >
          {resendMutation.isPending ? 'Sending…' : 'Resend code'}
        </button>
      </p>
    </>
  )
}
