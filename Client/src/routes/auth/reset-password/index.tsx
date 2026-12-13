import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import ActionBtn from '@/components/ui/action-btn'
import { FormBox } from '@/components/ui/form-box'
import { Logo } from '@/components/logo'
import { authApi } from '@/features/auth/api'
import { z } from 'zod'

const newPasswordSchema = z
  .object({
    newPassword: z
      .string({ message: 'Complete this field to continue' })
      .min(8, { message: 'Password must be at least 8 characters long' })
      .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
      .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
      .regex(/[!@#$%^&*(),.?":{}|<>]/, { message: 'Password must contain at least one special character' })
      .regex(/\d/, { message: 'Password must contain at least one number' }),
    confirmNewPassword: z.string({ message: 'Confirm your new password' }),
  })
  .refine(data => data.newPassword === data.confirmNewPassword, {
    message: "Passwords don't match",
    path: ['confirmNewPassword'],
  })

type NewPasswordSchemaType = z.infer<typeof newPasswordSchema>

interface ResetPasswordState {
  email: string
  otp: string
}

export default function ResetPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  const { email, otp } = (location.state as ResetPasswordState | null) ?? { email: '', otp: '' }

  const [isNewVisible, setIsNewVisible] = useState(false)
  const [isConfirmVisible, setIsConfirmVisible] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewPasswordSchemaType>({
    resolver: zodResolver(newPasswordSchema),
    mode: 'onBlur',
  })

  const mutation = useMutation({
    mutationFn: (data: NewPasswordSchemaType) => authApi.resetPassword({ email, otp, newPassword: data.newPassword }),
    onSuccess: ({ message }) => {
      toast.success(message)
      navigate('/auth/login')
    },
    onError: (err: Error) => {
      toast.error(err.message)
      // A wrong/expired code only surfaces here, since verify-reset-code
      // can't check it ahead of time — send them back to re-enter it.
      if (err.message.toLowerCase().includes('otp') || err.message.toLowerCase().includes('code')) {
        navigate(`/auth/verify-reset-code?email=${encodeURIComponent(email)}`)
      }
    },
  })

  if (!email || !otp) {
    return (
      <>
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-foreground">Missing verification</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Start from{' '}
          <Link to="/auth/forgot-password" className="font-medium text-brand-green">
            Reset password
          </Link>{' '}
          so we can confirm it's really you.
        </p>
      </>
    )
  }

  return (
    <>
      <Logo />

      <h1 className="mt-6 text-2xl font-bold text-foreground">Set a new password</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Choose a strong password you haven't used before. Make it at least 8 characters.
      </p>

      <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="mt-6 flex flex-col gap-4">
        <FormBox
          label="New password"
          type="password"
          id="newPassword"
          placeholder="Enter a new password"
          register={register}
          errors={errors.newPassword}
          name="newPassword"
          isVisible={isNewVisible}
          setIsVisible={setIsNewVisible}
        />
        <FormBox
          label="Confirm new password"
          type="password"
          id="confirmNewPassword"
          placeholder="Re-enter new password"
          register={register}
          errors={errors.confirmNewPassword}
          name="confirmNewPassword"
          isVisible={isConfirmVisible}
          setIsVisible={setIsConfirmVisible}
        />

        <ActionBtn
          text="Reset password"
          type="submit"
          loading={mutation.isPending}
          classname="w-full h-11 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </form>

      <Link to="/auth/login" className="mt-5 block text-center text-sm font-medium text-brand-green">
        Back to Sign in
      </Link>
    </>
  )
}
