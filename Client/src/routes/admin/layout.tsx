import { Loader2 } from 'lucide-react'
import { Navigate, Outlet } from 'react-router'
import { AdminDashboardShell } from '@/components/admin/dashboard-shell'
import { useCurrentUser } from '@/features/auth/use-auth'

export default function AdminLayout() {
  const { user, isLoading, isAuthenticated } = useCurrentUser()

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/auth/login" replace />
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return (
    <AdminDashboardShell user={user}>
      <Outlet />
    </AdminDashboardShell>
  )
}
