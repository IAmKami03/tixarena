import { Link } from 'react-router'
import { Input } from '@/components/ui/input'
import ActionBtn from '@/components/ui/action-btn'
import { SITE_NAME } from '@/components/seo'
import { Logo } from './logo'

const FOOTER_COLUMNS = [
  {
    heading: 'Discover',
    links: [
      { label: 'Explore events', to: '/explore' },
      { label: 'Concerts', to: '/explore' },
      { label: 'This weekend', to: '/explore' },
      { label: 'Free events', to: '/explore' },
      { label: 'Track a ticket', to: '/track-tickets' },
    ],
  },
  {
    heading: 'Organizers',
    links: [
      { label: 'Sell tickets', to: '/for-organizers' },
      { label: 'Pricing', to: '/for-organizers' },
      { label: 'Dashboard', to: '/auth/login' },
      { label: 'Promote an event', to: '/for-organizers' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'Terms', to: '/terms' },
      { label: 'Privacy', to: '/privacy' },
    ],
  },
] as const

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-brand-mint">
      {/* Newsletter strip */}
      <div className="border-b border-black/5 dark:border-white/10">
        <div className="mx-auto flex max-w-6xl xl:max-w-[1320px] flex-col items-start justify-between gap-4 px-5 py-10 sm:flex-row sm:items-center sm:px-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Never miss a good one.
            </h2>
            <p className="text-sm text-muted-foreground">
              Get the week&apos;s best events in your inbox. No spam
            </p>
          </div>
          <form className="flex w-full max-w-md gap-2 sm:w-auto" onSubmit={e => e.preventDefault()}>
            <Input type="email" placeholder="eventra@gmail.com" className="h-10 bg-background" />
            <ActionBtn
              type="submit"
              text="Subscribe"
              classname="h-10 shrink-0 bg-brand-green text-white hover:bg-brand-green/90"
            />
          </form>
        </div>
      </div>

      {/* Link columns */}
      <div className="relative z-10 mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-12 sm:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <Logo />
            <p className="mt-3 max-w-[24ch] text-sm text-muted-foreground">
              The trusted way to discover events and buy tickets in Nigeria.
            </p>
          </div>

          {FOOTER_COLUMNS.map(column => (
            <div key={column.heading}>
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {column.heading}
              </h3>
              <ul className="mt-3 flex flex-col gap-2.5">
                {column.links.map(link => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-sm text-foreground/80 hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col-reverse items-start justify-between gap-3 border-t border-black/5 dark:border-white/10 pt-6 text-xs tracking-wide text-muted-foreground uppercase sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} {SITE_NAME} · Lagos, Nigeria</span>
          <span>Made for the culture ◇</span>
        </div>
      </div>

      {/* Decorative oversized wordmark */}
      <div
        aria-hidden
        className="pointer-events-none relative bottom-[-2rem] flex items-center justify-center gap-4 select-none text-center text-[16vw] leading-none font-bold whitespace-nowrap text-brand-green/10 sm:bottom-[-6rem] sm:-mt-10"
      >
        <img 
          src="/logo.svg" 
          alt="" 
          className="w-full max-w-64 opacity-10"
        />
        {SITE_NAME}
      </div>
    </footer>
  )
}
