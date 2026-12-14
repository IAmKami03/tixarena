import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { Loader2 } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { FormBox } from '@/components/ui/form-box'
import { GoogleIcon } from '@/components/icons/google-icon'
import { Logo } from '@/components/logo'
import { authApi } from '@/features/auth/api'
import { isGoogleSignInEnabled, useGoogleAuth } from '@/features/auth/use-auth'
import { registerSchema, type RegisterSchemaType } from '@/lib/schema'

export default function Register() {
  const navigate = useNavigate()
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmVisible, setIsConfirmVisible] = useState(false)
  // Not part of registerSchema on purpose — this is a UI-only gate on the
  // submit button, not a field the backend needs to validate or store.
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const googleAuth = useGoogleAuth({
    onSuccess: () => {
      toast.success('Signed in with Google')
      navigate('/')
    },
    onError: message => toast.error(message),
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
  })

  const mutation = useMutation({
    mutationFn: (data: RegisterSchemaType) =>
      authApi.register({ fullname: data.fullname, email: data.email, phone: data.phone, password: data.password }),
    onSuccess: ({ data, message }) => {
      toast.success(message)
      // register returns { email } — verify-email needs it to call /auth/verify-email and /auth/resend-otp.
      navigate(`/auth/verify-email?email=${encodeURIComponent(data.email)}`)
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const onSubmit = (data: RegisterSchemaType) => {
    if (!agreedToTerms) {
      toast.error("You'll need to agree to the Terms of Service and Privacy Policy to continue.")
      return
    }
    mutation.mutate(data)
  }

  return (
    <>
      <Logo />

      <h1 className="mt-4 text-2xl font-bold text-foreground">Create your account</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Join thousands of people discovering and creating unforgettable events.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col gap-3">
        <FormBox
          label="Full Name"
          type="text"
          id="fullname"
          placeholder="eg. Ada Okafor"
          register={register}
          errors={errors.fullname}
          name="fullname"
        />
        <FormBox
          label="Email"
          type="email"
          id="email"
          placeholder="eg youexample@email.com"
          register={register}
          errors={errors.email}
          name="email"
        />
        <FormBox
          label="Phone number"
          type="tel"
          id="phone"
          placeholder="eg 09080000000"
          register={register}
          errors={errors.phone}
          name="phone"
        />
        <FormBox
          label="Password"
          type="password"
          id="password"
          placeholder="create password"
          register={register}
          errors={errors.password}
          name="password"
          isVisible={isPasswordVisible}
          setIsVisible={setIsPasswordVisible}
        />
        <FormBox
          label="Confirm password"
          type="password"
          id="confirmPassword"
          placeholder="confirm password"
          register={register}
          errors={errors.confirmPassword}
          name="confirmPassword"
          isVisible={isConfirmVisible}
          setIsVisible={setIsConfirmVisible}
        />

        <label className="flex items-start gap-2 text-sm text-muted-foreground">
          <Checkbox checked={agreedToTerms} onCheckedChange={() => setAgreedToTerms(prev => !prev)} className="mt-0.5" />
          <span>
            I agree to TixArena's{' '}
            <Link to="/terms" target="_blank" rel="noopener noreferrer" className="font-medium text-brand">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="font-medium text-brand">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        <ActionBtn
          text="Create Account"
          type="submit"
          loading={mutation.isPending}
          classname="w-full h-11 bg-brand text-white hover:bg-brand/90"
        />
      </form>

      {isGoogleSignInEnabled && (
        <>
          <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2"
            disabled={googleAuth.isPending}
            onClick={() => {
              if (!agreedToTerms) {
                toast.error("You'll need to agree to the Terms of Service and Privacy Policy to continue.")
                return
              }
              googleAuth.login()
            }}
          >
            {googleAuth.isPending ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon className="size-4" />}
            Sign in with Google
          </Button>
        </>
      )}

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/auth/login" className="font-medium text-brand">
          Sign in
        </Link>
      </p>
    </>
  )
}
