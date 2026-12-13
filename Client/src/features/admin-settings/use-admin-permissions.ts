import { useCurrentUser } from '@/features/auth/use-auth'

/**
 * Mirrors the server's requireAdminTier gating (see
 * middlewares/adminPermission.middleware.ts) — used to hide/disable
 * actions a 'support'-tier admin can't actually perform, so they don't
 * hit a 403 after clicking a button that was never going to work. This is
 * a UX convenience only; the server is what actually enforces this.
 */
export function useAdminPermissions() {
  const { user } = useCurrentUser()
  const tier = user?.adminRole ?? 'admin'

  return {
    tier,
    isOwner: tier === 'owner',
    // Support can do routine moderation (approve/reject/flag/dismiss) but
    // not money-moving or destructive actions.
    canManageMoney: tier === 'owner' || tier === 'admin',
    canManageSettings: tier === 'owner',
  }
}
