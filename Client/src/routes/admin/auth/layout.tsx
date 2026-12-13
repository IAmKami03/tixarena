import { Outlet } from 'react-router'
import { Logo } from '@/components/logo'

/**
 * Standalone shell, not a reskin of routes/organizer/auth/layout.tsx —
 * that one's a two-pane image layout, this is a single centered card on a
 * plain gradient, matching the Figma exactly. Nothing about the admin
 * console's own dark sidebar carries over here; this is the page an admin
 * sees before any of that renders.
 */
export default function AdminAuthLayout() {
  return (
    <div
      className="flex min-h-screen w-full flex-col items-center px-6 py-16"
      style={{ background: 'linear-gradient(to bottom, #E4F1EB, #FFFFFF)' }}
    >
      <Logo />
      <div className="mt-8 w-full max-w-md rounded-2xl bg-card/60 p-8 shadow-sm">
        <Outlet />
      </div>
    </div>
  )
}
