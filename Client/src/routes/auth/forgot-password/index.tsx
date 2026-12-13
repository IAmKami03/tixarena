import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { MailCheck } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { FormBox } from '@/components/ui/form-box'
import { Logo } from '@/components/logo'
import { authApi } from '@/features/auth/api'
import { forgotPasswordSchema, type ForgotPasswordSchemaType } from '@/lib/schema'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [sentTo, setSentTo] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordSchemaType>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onBlur',
  })

  const mutation = useMutation({
    mutationFn: (data: ForgotPasswordSchemaType) => authApi.forgotPassword(data),
    onSuccess: (_, variables) => setSentTo(variables.email),
    onError: (err: Error) => toast.error(err.message),
  })

  if (sentTo) {
    return (
      <>
        <Logo />

        <div className="mt-6 flex size-10 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">
          <MailCheck className="size-5" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-foreground">Check your email</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, we've sent a
          6-digit code to reset your password. The code expires in 15 minutes.
        </p>

        <ActionBtn
          text="Enter code"
          type="button"
          onClick={() => navigate(`/auth/verify-reset-code?email=${encodeURIComponent(sentTo)}`)}
          classname="mt-6 w-full h-11 bg-brand-green text-white hover:bg-brand-green/90"
        />
        <p className="mt-3 text-center text-sm text-muted-foreground">
          Didn't get it?{' '}
          <button type="button" onClick={() => mutation.mutate({ email: sentTo })} className="font-medium text-brand-green">
            Resend code
          </button>
        </p>

        <Link to="/auth/login" className="mt-5 block text-center text-sm font-medium text-brand-green">
          Back to Sign in
        </Link>
      </>
    )
  }

  return (
    <>
      <Logo />

      <h1 className="mt-6 text-2xl font-bold text-foreground">Reset password</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Enter the email on your account and we'll send you a code to reset it
      </p>

      <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="mt-6 flex flex-col gap-4">
        <FormBox
          label="Email"
          type="email"
          id="email"
          placeholder="eg you@email.com"
          register={register}
          errors={errors.email}
          name="email"
        />

        <ActionBtn
          text="Send Reset Code"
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
