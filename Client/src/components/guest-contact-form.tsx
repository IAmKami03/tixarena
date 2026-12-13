import { Link } from 'react-router'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { GuestContact } from '@/components/guest-contact'

/**
 * Shown instead of "tickets go to your account" whenever the person isn't
 * logged in — used by both the free-event RSVP card and the paid checkout
 * page, since both need exactly the same three fields. Phone is optional
 * everywhere a guest can already be identified by email alone; name+email
 * are the two resolveAttendeeInfo (server) actually requires.
 */
export function GuestContactForm({ value, onChange }: { value: GuestContact; onChange: (next: GuestContact) => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
      <p className="text-sm font-medium text-foreground">Continuing without an account</p>
      <p className="-mt-2 text-xs text-muted-foreground">
        We'll send your ticket here. You can{' '}
        <Link to="/auth/login" className="font-medium text-brand-green">
          sign in
        </Link>{' '}
        instead if you'd rather manage tickets from an account.
      </p>

      <div>
        <Label htmlFor="guest-name" className="text-xs tracking-wide text-muted-foreground uppercase">
          Full name
        </Label>
        <Input
          id="guest-name"
          placeholder="eg. Ada Okafor"
          className="mt-1.5"
          value={value.name}
          onChange={e => onChange({ ...value, name: e.target.value })}
        />
      </div>

      <div>
        <Label htmlFor="guest-email" className="text-xs tracking-wide text-muted-foreground uppercase">
          Email
        </Label>
        <Input
          id="guest-email"
          type="email"
          placeholder="eg you@email.com"
          className="mt-1.5"
          value={value.email}
          onChange={e => onChange({ ...value, email: e.target.value })}
        />
      </div>

      <div>
        <Label htmlFor="guest-phone" className="text-xs tracking-wide text-muted-foreground uppercase">
          Phone <span className="normal-case text-muted-foreground/70">(optional)</span>
        </Label>
        <Input
          id="guest-phone"
          type="tel"
          placeholder="+234800 000 0000"
          className="mt-1.5"
          value={value.phone}
          onChange={e => onChange({ ...value, phone: e.target.value })}
        />
      </div>
    </div>
  )
}
