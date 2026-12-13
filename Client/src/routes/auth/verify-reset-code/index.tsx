import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'react-toastify'
import ActionBtn from '@/components/ui/action-btn'
import { OtpInput } from '@/components/ui/otp-input'
import { Logo } from '@/components/logo'
import { authApi } from '@/features/auth/api'

export default function VerifyResetCode() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email') ?? ''
  const [otp, setOtp] = useState('')

  const resendMutation = useMutation({
    mutationFn: () => authApi.forgotPassword({ email }),
    onSuccess: ({ message }) => toast.success(message),
    onError: (err: Error) => toast.error(err.message),
  })

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault()
    // No standalone "verify reset code" endpoint exists on the backend —
    // /auth/reset-password checks email+otp+newPassword together in one
    // call. So this step can only confirm the code is complete (6 digits)
    // and hand it to the next screen; the code itself gets checked there,
    // on submit.
    navigate('/auth/reset-password', { state: { email, otp } })
  }

  if (!email) {
    return (
      <>
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-foreground">Missing email</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Start from{' '}
          <Link to="/auth/forgot-password" className="font-medium text-brand-green">
            Reset password
          </Link>{' '}
          so we know which account this code belongs to.
        </p>
      </>
    )
  }

  return (
    <>
      <Logo />

      <h1 className="mt-6 text-2xl font-bold text-foreground">Enter your code</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Enter the 6-digit code we sent to <span className="font-medium text-foreground">{email}</span>. It expires in
        15 minutes.
      </p>

      <form onSubmit={handleContinue} className="mt-6 flex flex-col gap-4">
        <OtpInput value={otp} onChange={setOtp} autoFocus />

        <ActionBtn
          text="Continue"
          type="submit"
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

      <Link to="/auth/login" className="mt-5 block text-center text-sm font-medium text-brand-green">
        Back to Sign in
      </Link>
    </>
  )
}
