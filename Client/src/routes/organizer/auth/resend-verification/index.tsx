import { ResendVerificationForm } from '@/components/auth/resend-verification-form'

export default function OrganizerResendVerification() {
  return <ResendVerificationForm verifyEmailPath="/organizer/auth/verify-email" loginPath="/organizer/auth/login" />
}
