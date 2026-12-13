import { Menu } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { Logo } from '@/components/logo'
import ActionBtn from '@/components/ui/action-btn'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { useCurrentUser, useLogout } from '@/features/auth/use-auth'
import { ProfileDropdown } from '@/components/navbar-profile-dropdown'
import { NotificationBell } from '@/components/notifications/notification-bell'
import { ThemeToggle } from '@/components/theme-toggle'
import { toast } from 'react-toastify'
import { useLocation, useNavigate } from 'react-router'

const NAV_LINKS = [
  { label: 'Explore', to: '/explore' },
  { label: 'For Organizers', to: '/for-organizers' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
] as const

function NavLinks({ onNavigate, className }: { onNavigate?: () => void; className?: string }) {
  return (
    <>
      {NAV_LINKS.map(link => (
        <NavLink
          key={link.to}
          to={link.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
              isActive && 'text-foreground',
              className
            )
          }
        >
          {link.label}
        </NavLink>
      ))}
    </>
  )
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'U'
}

export function Navbar() {
  const { user, isLoading, isAuthenticated } = useCurrentUser()
  const navigate = useNavigate()
  const location = useLocation()
  const logoutMutation = useLogout()

  const handleMobileLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success('Signed out')
        navigate('/')
      },
    })
  }

  return (
    <div className="fixed inset-x-0 top-0 z-50">
      <header className="border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex h-20 max-w-6xl xl:max-w-[1320px] items-center justify-between px-5 sm:px-8">
         <div className="flex items-center gap-10">
           <Logo />

          <nav className="hidden items-center gap-8 md:flex">
            <NavLinks />
          </nav>
         </div>

          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            {isLoading ? (
              <div className="size-8 animate-pulse rounded-full bg-muted" />
            ) : isAuthenticated && user ? (
              <>
                <NotificationBell />
                <ProfileDropdown user={user} />
              </>
            ) : (
              <>
                <Link
                  to="/auth/login"
                  className="px-3 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground"
                >
                  Log in
                </Link>
                <Link to="/auth/register">
                  <ActionBtn text="Get started" classname="bg-brand-green text-white hover:bg-brand-green/90" />
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 md:hidden">
            {isAuthenticated && user && <NotificationBell />}
            <Sheet>
              <SheetTrigger aria-label="Open menu">
                {isAuthenticated && user ? (
                  <Avatar className="size-8">
                    <AvatarImage src={user.avatarUrl} alt={user.fullname} />
                    <AvatarFallback className="bg-foreground text-xs text-background">
                      {initialsFromName(user.fullname)}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <Menu className="size-5" />
                )}
              </SheetTrigger>
              <SheetContent side="right" className="w-full gap-6 p-6 sm:max-w-xs">
              <SheetHeader className="p-0">
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>

              {isAuthenticated && user && (
                <SheetClose
                  render={
                    <Link to="/account" className="-mt-2 flex items-center gap-3 rounded-lg p-2 hover:bg-muted">
                      <Avatar className="size-10">
                        <AvatarImage src={user.avatarUrl} alt={user.fullname} />
                        <AvatarFallback className="bg-foreground text-sm text-background">
                          {initialsFromName(user.fullname)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{user.fullname}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </Link>
                  }
                />
              )}

              <nav className="flex flex-col gap-5">
                {NAV_LINKS.map(link => (
                  // Individual SheetClose per link, not the shared
                  // <NavLinks> component wrapped in one SheetClose — that
                  // used to render a Fragment of 4 links inside a single
                  // Close, and Base UI's render-prop cloning only injects
                  // its close-on-click handler onto ONE element, so
                  // clicking any of these 4 didn't close the sheet even
                  // though every other link/button in this menu did. Also
                  // using a plain string className here (computed from
                  // location.pathname) rather than NavLink's function-form
                  // className, since that prop merge is a case Base UI's
                  // cloning isn't guaranteed to handle.
                  <SheetClose
                    key={link.to}
                    render={
                      <Link
                        to={link.to}
                        className={cn(
                          'text-base font-medium text-muted-foreground',
                          location.pathname === link.to && 'text-foreground'
                        )}
                      />
                    }
                  >
                    {link.label}
                  </SheetClose>
                ))}
                {isAuthenticated && (
                  <>
                    <SheetClose render={<Link to="/tickets" className="text-base font-medium text-foreground" />}>
                      My tickets
                    </SheetClose>
                    <SheetClose render={<Link to="/saved-events" className="text-base font-medium text-foreground" />}>
                      Saved events
                    </SheetClose>
                  </>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-base font-medium text-foreground">Appearance</span>
                  <ThemeToggle />
                </div>
              </nav>

              <div className="mt-auto flex flex-col gap-2">
                {isAuthenticated ? (
                  <SheetClose
                    render={
                      <button type="button" onClick={handleMobileLogout} className="text-left text-sm font-medium text-destructive">
                        Sign out
                      </button>
                    }
                  />
                ) : (
                  <>
                    <SheetClose render={<Link to="/auth/register" className="w-full" />}>
                      <ActionBtn text="Get started" classname="h-11 w-full bg-brand-green text-white hover:bg-brand-green/90" />
                    </SheetClose>
                    <SheetClose render={<Link to="/auth/login" className="w-full" />}>
                      <ActionBtn text="Log in" variant="outline" classname="h-11 w-full" />
                    </SheetClose>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
          </div>
        </div>
      </header>
    </div>
  )
}

/** Height of the fixed navbar above (h-20 = 80px) — used to offset page content below it. */
export const NAVBAR_HEIGHT_PX = 80
