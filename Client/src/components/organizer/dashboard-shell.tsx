import { Link, NavLink, useLocation } from 'react-router'
import { motion, AnimatePresence } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Calendar,
  ChevronDown,
  LayoutGrid,
  Menu,
  Plus,
  ScanLine,
  Settings,
  Users,
  Wallet,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Logo } from '@/components/logo'
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { NotificationBell } from '@/components/notifications/notification-bell'
import type { SanitizedUser } from '@/features/auth/api'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  to?: string // omitted for sections that don't have a page yet
  icon: LucideIcon
}

const MANAGE_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/organizer', icon: LayoutGrid },
  { label: 'Events', to: '/organizer/events', icon: Calendar },
  { label: 'Attendees', to: '/organizer/attendees', icon: Users },
  { label: 'Check-in', to: '/organizer/check-in', icon: ScanLine },
  { label: 'Payouts', to: '/organizer/payouts', icon: Wallet },
  { label: 'Promotions', to: '/organizer/promotions', icon: BarChart3 },
]

// Drives the page title shown in the header bar — derived from the path
// rather than threaded through every route's `handle`, since this only
// needs a handful of section-level labels, not a per-page title.
// Note: the Figma mockups label this section "Tickets" in the header
// while calling the sidebar item "Events" — going with "Events" here for
// consistency with the sidebar and the rest of the app's convention that
// the header title matches the active nav item.
function getPageTitle(pathname: string): string {
  if (pathname === '/organizer') return 'Overview'
  if (pathname.startsWith('/organizer/events')) return 'Events'
  if (pathname.startsWith('/organizer/attendees')) return 'Attendees'
  if (pathname.startsWith('/organizer/check-in')) return 'Check-in'
  if (pathname.startsWith('/organizer/payouts')) return 'Payouts'
  if (pathname.startsWith('/organizer/promotions')) return 'Promotions'
  if (pathname.startsWith('/organizer/settings')) return 'Settings'
  return 'Eventra'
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
  return (
    <nav className="mt-6 flex flex-1 flex-col gap-6 px-3">
      <div>
        <p className="px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Manage</p>
        <ul className="mt-2 flex flex-col gap-0.5">
          {MANAGE_ITEMS.map(item => (
            <SidebarItem key={item.label} item={item} inSheet={inSheet} />
          ))}
        </ul>
      </div>

      <div>
        <p className="px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Account</p>
        <ul className="mt-2 flex flex-col gap-0.5">
          <SidebarItem item={{ label: 'Settings', to: '/organizer/settings', icon: Settings }} inSheet={inSheet} />
        </ul>
      </div>
    </nav>
  )
}

/**
 * Sidebar + top bar chrome for every page under /organizer (except auth
 * and onboarding, which have their own shells — see routes/organizer/auth
 * and routes/organizer/onboarding).
 */
export function OrganizerDashboardShell({ user, children }: { user: SanitizedUser; children: React.ReactNode }) {
  const orgName = user.organizerProfile?.businessName || user.fullname
  const location = useLocation()
  const pageTitle = getPageTitle(location.pathname)

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="hidden w-64 shrink-0 flex-col overflow-y-auto border-r border-border md:flex">
        <div className="flex items-center gap-2 px-5 py-5">
          <Logo />
          <Badge className="bg-brand-mint text-brand-green">ORGANIZER</Badge>
        </div>

        <OrgSwitcherButton orgName={orgName} />
        <NavList />

        <Link
          to="/"
          className="m-3 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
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
            <SheetContent side="left" className="flex w-full flex-col gap-0 p-0 sm:max-w-xs">
              <SheetHeader className="flex-row items-center gap-2 space-y-0 p-5">
                <SheetTitle>
                  <Logo />
                </SheetTitle>
                <Badge className="bg-brand-mint text-brand-green">ORGANIZER</Badge>
              </SheetHeader>

              <OrgSwitcherButton orgName={orgName} />
              <NavList inSheet />

              <SheetClose
                render={<Link to="/" />}
                className="m-3 mt-auto flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Back to site
              </SheetClose>
            </SheetContent>
          </Sheet>

          <h1 className="hidden text-xl font-bold text-foreground md:block">{pageTitle}</h1>
          <div className="flex items-center gap-3">
            <Link
              to="/organizer/events/create"
              className="flex h-9 items-center gap-1.5 rounded-lg bg-brand-green px-3.5 text-sm font-medium text-white hover:bg-brand-green/90"
            >
              <Plus className="size-4" />
              Create event
            </Link>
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

function OrgSwitcherButton({ orgName }: { orgName: string }) {
  return (
    <button
      type="button"
      className="mx-3 flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-left hover:bg-muted"
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-green text-xs font-semibold text-white">
        {initials(orgName)}
      </span>
      <span className="flex-1 truncate text-sm font-medium text-foreground">{orgName}</span>
      <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
    </button>
  )
}

function SidebarItem({ item, inSheet }: { item: NavItem; inSheet?: boolean }) {
  const Icon = item.icon
  const location = useLocation()

  if (!item.to) {
    return (
      <li>
        <div className="flex cursor-not-allowed items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground/60">
          <span className="flex items-center gap-2.5">
            <Icon className="size-4" />
            {item.label}
          </span>
          <span className="text-[10px] tracking-wide uppercase">Soon</span>
        </div>
      </li>
    )
  }

  // Same matching semantics as NavLink's own `end` prop (exact match for
  // Overview, prefix match for everything else) — computed here rather
  // than read off NavLink's isActive render-prop, so the children below
  // can stay a plain node instead of a function (SheetClose's `children`
  // type is base-ui's own Dialog.Close contract, not NavLink's, even
  // though the `render` merge forwards it there at runtime — a function
  // there risks a type mismatch that's not worth the shortcut).
  const isActive = item.to === '/organizer' ? location.pathname === item.to : location.pathname.startsWith(item.to)

  // The desktop sidebar and mobile Sheet's copy both exist in the DOM at
  // once (one just hidden by breakpoint, not unmounted) — separate
  // layoutIds per variant, or Motion would try to animate the pill
  // between two simultaneously-"active" elements it can't reconcile.
  const pillLayoutId = inSheet ? 'sidebar-active-pill-mobile' : 'sidebar-active-pill-desktop'

  const linkContent = (
    <>
      {isActive && (
        <motion.span
          layoutId={pillLayoutId}
          className="absolute inset-0 rounded-lg bg-brand-mint"
          transition={{ type: 'spring', stiffness: 500, damping: 35 }}
        />
      )}
      <Icon className="relative z-10 size-4" />
      <span className="relative z-10">{item.label}</span>
    </>
  )

  const linkClassName = cn(
    'relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'text-brand-green' : 'text-foreground hover:bg-muted'
  )

  // Inside the mobile Sheet, tapping a nav item should close the sheet too
  // — SheetClose's `render` prop swaps in the real NavLink underneath so
  // navigation and closing happen from the same tap.
  if (inSheet) {
    return (
      <li>
        <SheetClose render={<NavLink to={item.to} end={item.to === '/organizer'} className={linkClassName} />}>{linkContent}</SheetClose>
      </li>
    )
  }

  return (
    <li>
      <NavLink to={item.to} end={item.to === '/organizer'} className={linkClassName}>
        {linkContent}
      </NavLink>
    </li>
  )
}
