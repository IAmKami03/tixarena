import { Link } from 'react-router'

const EFFECTIVE_DATE = 'August 15, 2026'

const SECTION_CLASS = 'mt-8 text-sm leading-relaxed text-muted-foreground [&_strong]:text-foreground [&_a]:text-brand-green [&_a]:font-medium'

export default function Privacy() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— Legal</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Effective {EFFECTIVE_DATE}</p>

      <div className={SECTION_CLASS}>
        <p>
          This Privacy Policy explains what information Eventra collects, why, and how we handle it — whether you're browsing
          events, buying a ticket as a guest, or running your own events as an Organizer.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">1. Information we collect</h2>
      <div className={SECTION_CLASS}>
        <p>
          <strong>Account information:</strong> your name, email address, phone number, and password (stored encrypted, never
          in plain text) when you register. If you sign up with Google, we receive your name, email, and profile photo from
          Google instead.
        </p>
        <p className="mt-3">
          <strong>Profile &amp; content:</strong> a profile photo if you upload one, and — if you're an Organizer — your
          business name, category, city, contact details, bio, and bank account details (used only to send you payouts, and
          verified through Paystack; we never see or store your card details for organizer purchases).
        </p>
        <p className="mt-3">
          <strong>Ticket &amp; order information:</strong> events you've RSVP'd to, tickets you've bought, and the attendee
          name/email/phone attached to each ticket (which may be someone else's if you're buying on their behalf).
        </p>
        <p className="mt-3">
          <strong>Guest checkout:</strong> if you buy or RSVP without an account, we still keep the order and ticket tied to
          the email/phone you provided, so you can look it up later via "track my tickets."
        </p>
        <p className="mt-3">
          <strong>Payment information:</strong> when you pay for a ticket or a promotion, your card/bank details are entered
          directly into Paystack's own secure checkout — Eventra never sees or stores your full card number. We keep a record
          of the transaction (amount, status, reference) for receipts, refunds, and support.
        </p>
        <p className="mt-3">
          <strong>Usage &amp; device information:</strong> standard technical data like IP address, browser type, and pages
          visited, collected automatically to keep the Platform secure and working properly.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">2. How we use it</h2>
      <div className={SECTION_CLASS}>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Create and secure your account, and verify your identity when you log in</li>
          <li>Process ticket purchases, RSVPs, refunds, and — for Organizers — payouts</li>
          <li>Send you ticket confirmations, receipts, and event updates (postponements, cancellations)</li>
          <li>Send Organizers the notification emails they've opted into on their Settings page (new sales, payout confirmations, daily summaries, event approval decisions)</li>
          <li>Review and approve organizer accounts and event listings before they go live</li>
          <li>Detect and prevent fraud, abuse, or violations of our Terms of Service</li>
          <li>Improve the Platform and understand how people use it</li>
        </ul>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">3. Who we share it with</h2>
      <div className={SECTION_CLASS}>
        <p>We don't sell your personal information. We share it only where it's needed to actually run the Platform:</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>
            <strong>Paystack</strong>, to process payments and organizer payouts
          </li>
          <li>
            <strong>Brevo</strong> (our email provider), to send account, ticket, and notification emails
          </li>
          <li>
            <strong>The Organizer of an event you buy a ticket to</strong>, who can see the attendee list for their own event
            (name, email, ticket status) so they can manage entry and communicate with attendees
          </li>
          <li>Law enforcement or regulators, if we're legally required to</li>
        </ul>
        <p className="mt-3">We don't share your data with advertisers, and we don't run ads on Eventra.</p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">4. Cookies &amp; sessions</h2>
      <div className={SECTION_CLASS}>
        <p>
          We use a session cookie to keep you signed in and to remember a guest checkout session so you can manage tickets you
          bought without an account. We don't use third-party advertising or tracking cookies.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">5. Data retention</h2>
      <div className={SECTION_CLASS}>
        <p>
          We keep your account and order data for as long as your account is active, plus a reasonable period after — to
          honor refund windows, resolve disputes, and meet our financial record-keeping obligations. If you ask us to delete
          your account, we'll remove what we can, but we may need to retain transaction records where the law requires it.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">6. Your rights</h2>
      <div className={SECTION_CLASS}>
        <p>You can, at any time:</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>Access or update your account details from your Account page</li>
          <li>Turn organizer notification emails on or off from Settings</li>
          <li>
            Ask us to export or delete your data by emailing <a href="mailto:hello@eventra.ng">hello@eventra.ng</a>
          </li>
        </ul>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">7. Data security</h2>
      <div className={SECTION_CLASS}>
        <p>
          Passwords are stored hashed, not in plain text, and payment details are handled entirely by Paystack's own
          PCI-compliant systems rather than passing through our servers. No system is 100% secure, but we take reasonable
          technical and organizational steps to protect your information.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">8. Children's privacy</h2>
      <div className={SECTION_CLASS}>
        <p>Eventra isn't intended for anyone under 18. We don't knowingly collect information from children.</p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">9. Changes to this policy</h2>
      <div className={SECTION_CLASS}>
        <p>
          We may update this policy as Eventra grows — we'll update the effective date above when we do, and for material
          changes we'll make a reasonable effort to let you know.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">10. Contact</h2>
      <div className={SECTION_CLASS}>
        <p>
          Questions about this policy or your data? Reach us at <a href="mailto:hello@eventra.ng">hello@eventra.ng</a>. See
          also our <Link to="/terms">Terms of Service</Link>.
        </p>
      </div>
    </div>
  )
}
