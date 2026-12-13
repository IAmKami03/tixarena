import { Link, NavLink, useLocation } from 'react-router'
import { motion, AnimatePresence } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  FileText,
  LayoutGrid,
  Menu,
  RotateCcw,
  Settings,
  Users,
  Wallet,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { NotificationBell } from '@/components/notifications/notification-bell'
import type { SanitizedUser } from '@/features/auth/api'
import { useAdminOverview } from '@/features/admin-overview/use-admin-overview'
import { useAdminPermissions } from '@/features/admin-settings/use-admin-permissions'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  to?: string // omitted for sections that don't have a page yet — same "Soon" pattern as OrganizerDashboardShell
  icon: LucideIcon
  count?: number | null // null/0/undefined all just hide the badge — see SidebarItem
}

function buildNeedsActionItems(counts?: { approvals: number; refunds: number; reports: number }): NavItem[] {
  return [
    { label: 'Approvals', to: '/admin/approvals', icon: CheckCircle2, count: counts?.approvals },
    { label: 'Refunds', to: '/admin/refunds', icon: RotateCcw, count: counts?.refunds },
    { label: 'Reports', to: '/admin/reports', icon: FileText, count: counts?.reports },
  ]
}

const MANAGE_ITEMS: NavItem[] = [
  { label: 'Events', to: '/admin/events', icon: Calendar },
  { label: 'Organizers', to: '/admin/organizers', icon: Users },
  { label: 'Users', to: '/admin/users', icon: Users },
]

const PLATFORM_ITEMS: NavItem[] = [
  { label: 'Revenue', to: '/admin/revenue', icon: BarChart3 },
  { label: 'Payouts', to: '/admin/payouts', icon: Wallet },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
]

function getPageTitle(pathname: string): string {
  if (pathname === '/admin') return 'Overview'
  if (pathname.startsWith('/admin/approvals')) return 'Approvals'
  if (pathname.startsWith('/admin/refunds')) return 'Refunds & dispute'
  if (pathname.startsWith('/admin/events')) return 'Events'
  if (pathname.startsWith('/admin/organizers')) return 'Organizers'
  if (pathname.startsWith('/admin/users')) return 'Users'
  if (pathname.startsWith('/admin/revenue')) return 'Revenue'
  if (pathname.startsWith('/admin/payouts')) return 'Payouts'
  if (pathname.startsWith('/admin/reports')) return 'Reports'
  if (pathname.startsWith('/admin/settings')) return 'Settings'
  return 'Eventra Admin'
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('')
}

function NavList({ inSheet }: { inSheet?: boolean }) {
  // Same query Overview itself uses — react-query dedupes this against
  // Overview's own fetch when both are mounted, so this doesn't double the
  // request. Reports has no count since there's nothing backing it yet.
  const { data } = useAdminOverview()
  const { canManageSettings } = useAdminPermissions()
  const needsActionItems = buildNeedsActionItems(
    data
      ? {
          approvals: data.needsAction.pendingEventsCount + data.needsAction.organizersToVerifyCount + data.needsAction.promotionsPendingCount,
          refunds: data.needsAction.pendingRefundsCount,
          reports: data.trustAndSafety.flaggedEventsCount ?? 0,
        }
      : undefined
  )

  return (
    <nav className="mt-4 flex flex-1 flex-col gap-6 px-3">
      <ul className="flex flex-col gap-0.5">
        <SidebarItem item={{ label: 'Overview', to: '/admin', icon: LayoutGrid }} inSheet={inSheet} />
      </ul>

      <div>
        <p className="px-2 text-xs font-semibold tracking-wide text-white/40 uppercase">Needs action</p>
        <ul className="mt-2 flex flex-col gap-0.5">
          {needsActionItems.map(item => (
            <SidebarItem key={item.label} item={item} inSheet={inSheet} />
          ))}
        </ul>
      </div>

      <div>
        <p className="px-2 text-xs font-semibold tracking-wide text-white/40 uppercase">Manage</p>
        <ul className="mt-2 flex flex-col gap-0.5">
          {MANAGE_ITEMS.map(item => (
            <SidebarItem key={item.label} item={item} inSheet={inSheet} />
          ))}
        </ul>
      </div>

      <div>
        <p className="px-2 text-xs font-semibold tracking-wide text-white/40 uppercase">Platform</p>
        <ul className="mt-2 flex flex-col gap-0.5">
          {PLATFORM_ITEMS.filter(item => item.label !== 'Settings' || canManageSettings).map(item => (
            <SidebarItem key={item.label} item={item} inSheet={inSheet} />
          ))}
        </ul>
      </div>
    </nav>
  )
}

/**
 * Sidebar + top bar chrome for every page under /admin. Deliberately its
 * own component rather than a themed variant of OrganizerDashboardShell —
 * the Figma admin console uses a permanently-dark sidebar (vs. the
 * organizer dashboard's light one), different nav sections, and no
 * "Create event"/org-switcher affordances, so forcing one shared component
 * to cover both would mean more theme-branching than shared code.
 *
 * Only "Overview" is wired to a real route so far — everything else
 * renders the same disabled "Soon" state OrganizerDashboardShell uses for
 * NavItems without a `to`, one section at a time as each gets built.
 */
export function AdminDashboardShell({ user, children }: { user: SanitizedUser; children: React.ReactNode }) {
  const location = useLocation()
  const pageTitle = getPageTitle(location.pathname)

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="hidden w-64 shrink-0 flex-col overflow-y-auto border-r border-white/10 bg-[#0B0D10] text-white md:flex">
        <div className="flex items-center gap-2 px-5 py-5">
          <img src="/logo.svg" alt="" aria-hidden="true" className="h-7 w-7" />
          <span className="text-xl font-bold tracking-tight">Eventra</span>
          <Badge className="bg-amber-500/15 text-amber-400">ADMIN</Badge>
        </div>

        <AdminIdentityBlock user={user} />
        <NavList />

        <Link
          to="/"
          className="m-3 mt-auto flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-white/50 hover:bg-white/5 hover:text-white"
        >
          Back to site
        </Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
          <Sheet>
            <SheetTrigger className="md:hidden" aria-label="Open menu">
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="flex w-full flex-col gap-0 border-none bg-[#0B0D10] p-0 text-white sm:max-w-xs">
              <SheetHeader className="flex-row items-center gap-2 space-y-0 p-5">
                <SheetTitle className="flex items-center gap-2 text-white">
                  <img src="/logo.svg" alt="" aria-hidden="true" className="h-7 w-7" />
                  <span className="text-xl font-bold tracking-tight">Eventra</span>
                </SheetTitle>
                <Badge className="bg-amber-500/15 text-amber-400">ADMIN</Badge>
              </SheetHeader>

              <AdminIdentityBlock user={user} />
              <NavList inSheet />

              <SheetClose
                render={<Link to="/" />}
                className="m-3 mt-auto flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-white/50 hover:bg-white/5 hover:text-white"
              >
                Back to site
              </SheetClose>
            </SheetContent>
          </Sheet>

          <h1 className="hidden text-xl font-bold text-foreground md:block">{pageTitle}</h1>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <Avatar className="size-9 bg-brand-mint">
              <AvatarImage src={user.avatarUrl} alt={user.fullname} />
              <AvatarFallback className="bg-brand-mint text-sm font-semibold text-brand-green">
                {initials(user.fullname)}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

function AdminIdentityBlock({ user }: { user: SanitizedUser }) {
  return (
    <div className="mx-3 flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-green text-xs font-semibold text-white">
        {initials(user.fullname)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">Admin Console</p>
        <p className="truncate text-[10px] tracking-wide text-white/40 uppercase">Operations</p>
      </div>
    </div>
  )
}

function SidebarItem({ item, inSheet }: { item: NavItem; inSheet?: boolean }) {
  const Icon = item.icon
  const location = useLocation()

  if (!item.to) {
    return (
      <li>
        <div className="flex cursor-not-allowed items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-white/30">
          <span className="flex items-center gap-2.5">
            <Icon className="size-4" />
            {item.label}
          </span>
          <span className="text-[10px] tracking-wide uppercase">Soon</span>
        </div>
      </li>
    )
  }

  const isActive = item.to === '/admin' ? location.pathname === item.to : location.pathname.startsWith(item.to)
  const pillLayoutId = inSheet ? 'admin-sidebar-active-pill-mobile' : 'admin-sidebar-active-pill-desktop'

  const linkContent = (
    <>
      {isActive && (
        <motion.span
          layoutId={pillLayoutId}
          className="absolute inset-0 rounded-lg bg-brand-green"
          transition={{ type: 'spring', stiffness: 500, damping: 35 }}
        />
      )}
      <span className="relative z-10 flex flex-1 items-center gap-2.5">
        <Icon className="size-4" />
        {item.label}
      </span>
      {Boolean(item.count) && (
        <Badge className={cn('relative z-10 bg-amber-400 text-white', isActive && 'bg-white/20')}>{item.count}</Badge>
      )}
    </>
  )

  const linkClassName = cn(
    'relative flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'
  )

  if (inSheet) {
    return (
      <li>
        <SheetClose render={<NavLink to={item.to} end={item.to === '/admin'} className={linkClassName} />}>{linkContent}</SheetClose>
      </li>
    )
  }

  return (
    <li>
      <NavLink to={item.to} end={item.to === '/admin'} className={linkClassName}>
        {linkContent}
      </NavLink>
    </li>
  )
}
