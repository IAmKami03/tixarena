import { Outlet } from 'react-router'
import { Diamond } from 'lucide-react'
import { Logo } from '@/components/logo'
import { Badge } from '@/components/ui/badge'

const PANEL_BULLETS = ['Sell tickets by card, transfer & USSD', 'Scan guests in at the gate, even offline', 'Get paid a few days after your event']

/**
 * Mirrors routes/auth/layout.tsx (same two-pane shell, same form-side
 * width/spacing) so the organizer auth pages behave identically to the
 * attendee ones — this is purely a different skin, not a different flow.
 * Swap /on.jpg for the final asset when it's ready; using a separate
 * file from the attendee /auth.png so replacing one never touches the
 * other.
 */
export default function OrganizerAuthLayout() {
  return (
    <div className="flex h-screen w-full overflow-hidden">
      <div className="no-scrollbar flex h-full w-full justify-center overflow-y-auto px-6 py-6 sm:px-12 lg:w-1/2 lg:justify-start lg:px-16">
        <div className="m-auto w-full max-w-md py-4">
          <div className="flex items-center gap-2">
            <Logo />
            <Badge className="bg-brand-mint text-brand-green">ORGANIZER</Badge>
          </div>
          <Outlet />
        </div>
      </div>

      <div className="relative hidden h-full w-1/2 shrink-0 overflow-hidden rounded-2xl p-3 lg:block">
        <img
          src="/on.jpg"
          alt="Crowd at a live concert lit by green stage lights"
          className="h-full w-full rounded-2xl object-cover"
        />
        <div className="absolute right-12 bottom-8 left-12 text-white">
          <p className="text-xs font-semibold tracking-wider text-amber-400 uppercase">№ Org · Sell with Eventra</p>
          <h2 className="mt-2 text-2xl font-bold text-balance">
            Your events,
            <br />
            properly run.
          </h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-white/90">
            {PANEL_BULLETS.map(bullet => (
              <li key={bullet} className="flex items-center gap-2">
                <Diamond className="size-2.5 shrink-0 fill-white text-white" />
                {bullet}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
