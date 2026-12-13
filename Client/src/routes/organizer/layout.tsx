import { Loader2 } from 'lucide-react'
import { Navigate, Outlet } from 'react-router'
import { OrganizerDashboardShell } from '@/components/organizer/dashboard-shell'
import { useCurrentUser } from '@/features/auth/use-auth'

export default function OrganizerLayout() {
  const { user, isLoading, isAuthenticated } = useCurrentUser()

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/organizer/auth/login" replace />
  }

  if (user?.role !== 'organizer') {
    return <Navigate to="/" replace />
  }

  return (
    <OrganizerDashboardShell user={user}>
      <Outlet />
    </OrganizerDashboardShell>
  )
}
