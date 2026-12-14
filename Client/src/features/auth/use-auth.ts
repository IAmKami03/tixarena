import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useGoogleLogin } from '@react-oauth/google'
import { authApi, type SanitizedUser } from '@/features/auth/api'

export const currentUserKey = ['auth', 'me'] as const

/**
 * The single source of truth for "is anyone logged in, and as whom" —
 * Navbar, the profile dropdown, and the Profile page all read from this
 * same cached query instead of each tracking their own local auth state.
 * A failed request (401, logged out) just means `user` is undefined —
 * that's a normal, expected state here, not an error to alarm about.
 */
export function useCurrentUser() {
  const query = useQuery({
    queryKey: currentUserKey,
    queryFn: () => authApi.me(),
    select: response => response.data,
    retry: false,
    staleTime: 60 * 1000,
  })

  return {
    user: query.data,
    isLoading: query.isLoading,
    isAuthenticated: Boolean(query.data),
  }
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      // Settled, not onSuccess — even if the network call fails, the
      // person clicked "sign out" and the UI should reflect that locally;
      // the session cookie will simply expire server-side on its own.
      //
      // clear() (not setQueryData(key, undefined) — that's a documented
      // no-op in TanStack Query, passing undefined leaves existing cached
      // data untouched, which was the actual bug here) wipes every cached
      // query, not just the current-user one, so tickets/saved-events/etc
      // from this session can't leak to the next person on a shared device.
      queryClient.clear()
    },
  })
}

/**
 * Whether "Sign in with Google" is available in this build. Google's script
 * throws ("Missing required parameter client_id") as soon as useGoogleLogin
 * runs without a client ID, which crashed every auth page, so the hook is only
 * used when VITE_GOOGLE_CLIENT_ID is set and the buttons are hidden otherwise.
 */
export const isGoogleSignInEnabled = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)

type GoogleTokenLoginOptions = { onToken: (accessToken: string) => void; onError: () => void }

function useConfiguredGoogleTokenLogin({ onToken, onError }: GoogleTokenLoginOptions) {
  return useGoogleLogin({
    flow: 'implicit',
    scope: 'openid email profile',
    onSuccess: tokenResponse => onToken(tokenResponse.access_token),
    onError,
  })
}

function useUnconfiguredGoogleTokenLogin(options: GoogleTokenLoginOptions): () => void {
  return () => options.onError()
}

// Chosen once at module load (the env var is fixed at build time), so every
// render calls the same hook.
const useGoogleTokenLogin = isGoogleSignInEnabled ? useConfiguredGoogleTokenLogin : useUnconfiguredGoogleTokenLogin

/**
 * Wraps useGoogleLogin's implicit-flow login (returns an access token from
 * Google, not an ID token — see google-auth.service.ts on the backend for
 * why: it's verified there via Google's tokeninfo + userinfo endpoints
 * rather than local JWT verification, specifically so this hook can be
 * wired to the app's own custom-styled button instead of Google's own
 * rendered one). Shared by both Login and Register's "Sign in with Google".
 */
export function useGoogleAuth({
  onSuccess,
  onError,
  role,
}: { onSuccess?: (user: SanitizedUser) => void; onError?: (message: string) => void; role?: 'attendee' | 'organizer' } = {}) {
  const queryClient = useQueryClient()

  const exchangeToken = useMutation({
    mutationFn: (accessToken: string) => authApi.googleAuth(accessToken, role),
    onSuccess: ({ data }) => {
      primeCurrentUser(queryClient, data)
      onSuccess?.(data)
    },
    onError: (err: Error) => onError?.(err.message),
  })

  const startGoogleLogin = useGoogleTokenLogin({
    onToken: accessToken => exchangeToken.mutate(accessToken),
    onError: () => onError?.('Google sign-in was cancelled or failed'),
  })

  // Takes no arguments so it can be passed straight to onClick without the
  // click event being forwarded to Google as config.
  const login = () => startGoogleLogin()

  return { login, isPending: exchangeToken.isPending }
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: import('@/features/auth/api').UpdateProfileInput) => authApi.updateProfile(body),
    onSuccess: ({ data }) => primeCurrentUser(queryClient, data),
  })
}

export function useUploadAvatar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => authApi.uploadAvatar(file),
    onSuccess: ({ data }) => primeCurrentUser(queryClient, data),
  })
}

/** Called after register/login/verify-email succeed, so the navbar updates immediately instead of waiting on the next natural refetch. */
export function primeCurrentUser(queryClient: ReturnType<typeof useQueryClient>, user: SanitizedUser) {
  queryClient.setQueryData(currentUserKey, { data: user, message: '' })
}
