import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'react-toastify'
import { Loader2 } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { FormBox } from '@/components/ui/form-box'
import { GoogleIcon } from '@/components/icons/google-icon'
import { Logo } from '@/components/logo'
import { authApi } from '@/features/auth/api'
import { primeCurrentUser, isGoogleSignInEnabled, useGoogleAuth } from '@/features/auth/use-auth'
import { loginSchema, type LoginSchemaType } from '@/lib/schema'

export default function Login() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  // Set by RequireAuth when it redirects someone here from a page they
  // needed to be signed in for (e.g. /tickets) — send them back to it
  // instead of always landing on the homepage. Only ever an internal path
  // (RequireAuth builds it from the current location), never external.
  const [searchParams] = useSearchParams()
  const redirectTo = searchParams.get('redirect')
  const postLoginPath = redirectTo?.startsWith('/') ? redirectTo : '/'

  const googleAuth = useGoogleAuth({
    onSuccess: () => {
      toast.success('Signed in with Google')
      navigate(postLoginPath)
    },
    onError: message => toast.error(message),
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  })

  const mutation = useMutation({
    mutationFn: (data: LoginSchemaType) => authApi.login({ email: data.email, password: data.password, context: 'attendee' }),
    onSuccess: ({ data, message }) => {
      primeCurrentUser(queryClient, data)
      toast.success(message)
      navigate(postLoginPath)
    },
    onError: (err: Error) => {
      // login() returns a 403 with this exact message when the account
      // exists but isn't verified yet — route straight back into the OTP
      // flow instead of leaving the person stuck on a plain error toast.
      if (err.message === 'Please verify your email before logging in') {
        toast.info(err.message)
        return
      }
      toast.error(err.message)
    },
  })

  const onSubmit = (data: LoginSchemaType) => {
    mutation.mutate(data, {
      onError: (err: Error) => {
        if (err.message === 'Please verify your email before logging in') {
          navigate(`/auth/verify-email?email=${encodeURIComponent(data.email)}`)
        }
      },
    })
  }

  return (
    <>
      <Logo />

      <h1 className="mt-6 text-2xl font-bold text-foreground">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">Sign in to keep your tickets and saved event in one place</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-4">
        <FormBox
          label="Email"
          type="email"
          id="email"
          placeholder="eg you@email.com"
          register={register}
          errors={errors.email}
          name="email"
        />
        <FormBox
          label="Password"
          type="password"
          id="password"
          placeholder="enter password"
          register={register}
          errors={errors.password}
          name="password"
          isVisible={isPasswordVisible}
          setIsVisible={setIsPasswordVisible}
        />

        <ActionBtn
          text="Sign in"
          type="submit"
          loading={mutation.isPending}
          classname="w-full h-11 bg-brand text-white hover:bg-brand/90"
        />

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-foreground">
            <Checkbox checked={rememberMe} onCheckedChange={() => setRememberMe(prev => !prev)} />
            Remember me
          </label>
          <Link to="/auth/forgot-password" className="font-medium text-brand">
            Forgot Password ?
          </Link>
        </div>
        <p className="text-center text-sm text-muted-foreground">
          Need to verify your email?{' '}
          <Link to="/auth/resend-verification" className="font-medium text-brand">
            Verify now
          </Link>
        </p>
      </form>

      {isGoogleSignInEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2"
            disabled={googleAuth.isPending}
            onClick={googleAuth.login}
          >
            {googleAuth.isPending ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon className="size-4" />}
            Sign in with Google
          </Button>
        </>
      )}

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Don't have an account?{' '}
        <Link to="/auth/register" className="font-medium text-brand">
          Sign up
        </Link>
      </p>
    </>
  )
}
