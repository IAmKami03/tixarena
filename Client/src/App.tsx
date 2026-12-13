import { RouterProvider } from 'react-router'
import { ToastContainer, Bounce } from 'react-toastify';
import { QueryClientProvider } from '@tanstack/react-query'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { router } from './routes'
import { queryClient } from './lib/utils';
import { ThemeProvider } from './components/theme-provider'
import { useTheme } from './components/theme-context'

function AppContent() {
  const { resolvedTheme } = useTheme()

  return (
    <>
      <ToastContainer position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={resolvedTheme}
        transition={Bounce} />
      {/* Always mounted, even with an empty clientId when the env var isn't
          set — useGoogleLogin() (used by the Sign in with Google buttons)
          throws at render time if called outside this provider at all, so
          conditionally mounting it would crash those pages entirely rather
          than just leaving the button non-functional. The actual "is this
          configured" check happens in use-google-auth.ts before attempting
          a login, so a missing key fails with a clear toast instead. */}
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </GoogleOAuthProvider>
    </>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}

export default App
