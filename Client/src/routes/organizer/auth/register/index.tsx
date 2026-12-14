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
import { authApi } from '@/features/auth/api'
import { isGoogleSignInEnabled, useGoogleAuth } from '@/features/auth/use-auth'
import { organizerLandingPath } from '@/features/organizer-onboarding/use-organizer-onboarding'
import { organizerRegisterSchema, type OrganizerRegisterSchemaType } from '@/lib/schema'

export default function OrganizerRegister() {
  const navigate = useNavigate()
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmVisible, setIsConfirmVisible] = useState(false)
  // Separate from the Organizer Terms & Payout Policy checkbox later in
  // onboarding (routes/organizer/onboarding/review) — that one's specific
  // to selling tickets and getting paid; this is the general platform
  // agreement every account, attendee or organizer, needs to accept.
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const googleAuth = useGoogleAuth({
    role: 'organizer',
    onSuccess: user => {
      toast.success('Signed in with Google')
      navigate(organizerLandingPath(user))
    },
    onError: message => toast.error(message),
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrganizerRegisterSchemaType>({
    resolver: zodResolver(organizerRegisterSchema),
    mode: 'onBlur',
  })

  const mutation = useMutation({
    mutationFn: (data: OrganizerRegisterSchemaType) =>
      authApi.register({ fullname: data.fullname, email: data.email, password: data.password, role: 'organizer' }),
    onSuccess: ({ data, message }) => {
      toast.success(message)
      navigate(`/organizer/auth/verify-email?email=${encodeURIComponent(data.email)}`)
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const onSubmit = (data: OrganizerRegisterSchemaType) => {
    if (!agreedToTerms) {
      toast.error("You'll need to agree to the Terms of Service and Privacy Policy to continue.")
      return
    }
    mutation.mutate(data)
  }

  return (
    <>
      <h1 className="mt-4 text-2xl font-bold text-foreground">Start selling tickets.</h1>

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
          placeholder="eg you@email.com"
          register={register}
          errors={errors.email}
          name="email"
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
          text="Create Organizer Account"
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
            Sign up with Google
          </Button>
        </>
      )}

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/organizer/auth/login" className="font-medium text-brand">
          Sign in
        </Link>
      </p>
      <p className="mt-1 text-center text-sm">
        <Link to="/organizer/events" className="font-medium text-muted-foreground">
          Preview the dashboard →
        </Link>
      </p>
    </>
  )
}
