import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'react-toastify'
import { z } from 'zod'
import ActionBtn from '@/components/ui/action-btn'
import { FormBox } from '@/components/ui/form-box'
import { OtpInput } from '@/components/ui/otp-input'
import { authApi } from '@/features/auth/api'

const acceptInviteSchema = z
  .object({
    newPassword: z
      .string({ message: 'Complete this field to continue' })
      .min(8, { message: 'Password must be at least 8 characters long' })
      .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
      .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
      .regex(/[!@#$%^&*(),.?":{}|<>]/, { message: 'Password must contain at least one special character' })
      .regex(/\d/, { message: 'Password must contain at least one number' }),
    confirmPassword: z.string({ message: 'Confirm your password' }),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type AcceptInviteSchemaType = z.infer<typeof acceptInviteSchema>

/**
 * One combined form (OTP + password + confirm) rather than the attendee
 * flow's two-step "enter code" then "set password" — there's no separate
 * "forgot password" trigger step here to split around; the invite email
 * itself is that trigger, so asking for everything at once is simpler.
 * Same POST /auth/reset-password underneath either way (see
 * resetPassword's own comment on why an admin invite marks itself
 * accepted there rather than needing a separate endpoint).
 */
export default function AcceptAdminInvite() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email') ?? ''
  const [otp, setOtp] = useState('')
  const [isNewVisible, setIsNewVisible] = useState(false)
  const [isConfirmVisible, setIsConfirmVisible] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AcceptInviteSchemaType>({
    resolver: zodResolver(acceptInviteSchema),
    mode: 'onBlur',
  })

  const mutation = useMutation({
    mutationFn: (data: AcceptInviteSchemaType) => authApi.resetPassword({ email, otp, newPassword: data.newPassword }),
    onSuccess: () => {
      toast.success("You're all set — sign in with your new password")
      navigate('/admin/auth/login')
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const resendMutation = useMutation({
    mutationFn: () => authApi.forgotPassword({ email }),
    onSuccess: ({ message }) => toast.success(message),
    onError: (err: Error) => toast.error(err.message),
  })

  if (!email) {
    return (
      <>
        <h1 className="text-2xl font-bold text-foreground">Missing invite link</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Use the link from your invite email, or ask whoever invited you to resend it from Settings.
        </p>
      </>
    )
  }

  const handleSubmitWithOtp = (data: AcceptInviteSchemaType) => {
    if (otp.length !== 6) {
      toast.error('Enter the 6-digit code from your invite email')
      return
    }
    mutation.mutate(data)
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-foreground">Set up your account</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        You've been invited to Eventra's admin team as <span className="font-medium text-foreground">{email}</span>. Enter the
        code from your invite email and choose a password to get started.
      </p>

      <form onSubmit={handleSubmit(handleSubmitWithOtp)} className="mt-6 flex flex-col gap-4">
        <div>
          <label className="text-sm font-medium text-foreground">Invite code</label>
          <div className="mt-1.5">
            <OtpInput value={otp} onChange={setOtp} autoFocus />
          </div>
        </div>

        <FormBox
          label="Password"
          type="password"
          id="newPassword"
          placeholder="Choose a password"
          register={register}
          errors={errors.newPassword}
          name="newPassword"
          isVisible={isNewVisible}
          setIsVisible={setIsNewVisible}
        />
        <FormBox
          label="Confirm password"
          type="password"
          id="confirmPassword"
          placeholder="Re-enter your password"
          register={register}
          errors={errors.confirmPassword}
          name="confirmPassword"
          isVisible={isConfirmVisible}
          setIsVisible={setIsConfirmVisible}
        />

        <ActionBtn
          text="Set up account"
          type="submit"
          loading={mutation.isPending}
          classname="w-full h-11 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Didn't get a code?{' '}
        <button
          type="button"
          onClick={() => resendMutation.mutate()}
          disabled={resendMutation.isPending}
          className="font-medium text-brand-green disabled:opacity-50"
        >
          {resendMutation.isPending ? 'Sending…' : 'Resend code'}
        </button>
      </p>

      <Link to="/admin/auth/login" className="mt-5 block text-center text-sm font-medium text-brand-green">
        Back to Sign in
      </Link>
    </>
  )
}
