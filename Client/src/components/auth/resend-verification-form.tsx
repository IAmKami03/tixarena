import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { z } from 'zod'
import ActionBtn from '@/components/ui/action-btn'
import { FormBox } from '@/components/ui/form-box'
import { authApi } from '@/features/auth/api'

const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
})
type EmailSchemaType = z.infer<typeof emailSchema>

/**
 * Closes a real gap: previously the only ways back to /auth/verify-email
 * were the link from right after registering (gone once that tab closes)
 * or attempting a login, which only redirects here as a side effect of
 * the "please verify your email" error — nothing stated outright "click
 * here to verify your email." This is that direct entry point, linked
 * from the login page next to "Forgot password?". Shared between the
 * attendee and organizer surfaces via `verifyEmailPath`/`loginPath`,
 * since the underlying resendOtp endpoint is role-agnostic.
 */
export function ResendVerificationForm({ verifyEmailPath, loginPath }: { verifyEmailPath: string; loginPath: string }) {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmailSchemaType>({ resolver: zodResolver(emailSchema), mode: 'onBlur' })

  const mutation = useMutation({
    mutationFn: (data: EmailSchemaType) => authApi.resendOtp({ email: data.email }),
    onSuccess: ({ message }, data) => {
      toast.success(message)
      navigate(`${verifyEmailPath}?email=${encodeURIComponent(data.email)}`)
    },
    onError: (err: Error) => {
      // Already verified isn't really an error from the person's point of
      // view — send them to log in instead of leaving them stuck here.
      if (err.message.toLowerCase().includes('already verified')) {
        toast.info('This account is already verified — you can log in')
        navigate(loginPath)
        return
      }
      toast.error(err.message)
    },
  })

  return (
    <>
      <h1 className="text-2xl font-bold text-foreground">Verify your email</h1>
      <p className="mt-1 text-sm text-muted-foreground">Enter the email you signed up with and we'll send you a fresh verification code.</p>

      <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="mt-6 flex flex-col gap-4">
        <FormBox label="Email" type="email" id="email" placeholder="eg you@email.com" register={register} errors={errors.email} name="email" />

        <ActionBtn
          text="Send code"
          type="submit"
          loading={mutation.isPending}
          classname="w-full h-11 bg-brand-green text-white hover:bg-brand-green/90"
        />
      </form>

      <Link to={loginPath} className="mt-5 block text-center text-sm font-medium text-brand-green">
        Back to Sign in
      </Link>
    </>
  )
}
