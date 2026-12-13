import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { organizerOnboardingApi, type OrganizerProfileInput } from '@/features/organizer-onboarding/api'
import { primeCurrentUser } from '@/features/auth/use-auth'
import type { SanitizedUser } from '@/features/auth/api'

/**
 * Where an organizer should land right after auth (register/verify-email/
 * login, including Google). Anyone who hasn't submitted the onboarding
 * wizard yet (no profile, or still 'draft') goes to the wizard instead of
 * straight to the dashboard — the dashboard assumes org info already
 * exists (name in the sidebar, etc).
 */
export function organizerLandingPath(user: SanitizedUser): string {
  const status = user.organizerProfile?.approvalStatus
  if (!status || status === 'draft') return '/organizer/onboarding'
  return '/organizer/events'
}

/**
 * The wizard reads organizerProfile straight off useCurrentUser() (it's
 * already on SanitizedUser) instead of a separate fetch — one less request,
 * and one less cache to keep in sync with the auth cache after every save.
 */
export function useBanks() {
  return useQuery({
    queryKey: ['organizer', 'banks'],
    queryFn: organizerOnboardingApi.listBanks,
    select: response => response.data,
    staleTime: 60 * 60 * 1000, // matches the server's 24h cache — no reason to refetch sooner
  })
}

export function useSaveOrganizerProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: OrganizerProfileInput) => organizerOnboardingApi.saveProfile(body),
    onSuccess: ({ data }) => primeCurrentUser(queryClient, data),
  })
}

export function useSubmitOrganizerProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: { agreedToTerms: boolean }) => organizerOnboardingApi.submitForReview(body),
    onSuccess: ({ data }) => primeCurrentUser(queryClient, data),
  })
}

export function useResolveAccount() {
  return useMutation({
    mutationFn: (body: { accountNumber: string; bankCode: string }) => organizerOnboardingApi.resolveAccount(body),
  })
}

export function useUploadOrganizerDocument() {
  return useMutation({
    mutationFn: (file: File) => organizerOnboardingApi.uploadDocument(file),
  })
}
