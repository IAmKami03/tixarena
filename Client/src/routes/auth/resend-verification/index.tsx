import { ResendVerificationForm } from '@/components/auth/resend-verification-form'

export default function ResendVerification() {
  return <ResendVerificationForm verifyEmailPath="/auth/verify-email" loginPath="/auth/login" />
}
