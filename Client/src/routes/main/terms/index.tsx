import { Link } from 'react-router'

const EFFECTIVE_DATE = 'August 15, 2026'

const SECTION_CLASS = 'mt-8 text-sm leading-relaxed text-muted-foreground [&_strong]:text-foreground [&_a]:text-brand [&_a]:font-medium'

export default function Terms() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
      <p className="text-xs font-medium tracking-wide text-brand uppercase">— Legal</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Effective {EFFECTIVE_DATE}</p>

      <div className={SECTION_CLASS}>
        <p>
          These Terms of Service ("Terms") govern your use of TixArena — the website, apps, and services we provide for
          discovering, creating, and selling tickets to events (the "Platform"). By creating an account, browsing events, or
          buying a ticket, you agree to these Terms. If you don't agree, please don't use TixArena.
        </p>
        <p className="mt-3">
          TixArena is built for Nigeria — pricing is in Naira (₦), and payments run through Paystack, our payment processor.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">1. Who this applies to</h2>
      <div className={SECTION_CLASS}>
        <p>
          Anyone using TixArena falls into one or both of two roles: an <strong>Attendee</strong> (someone browsing, RSVPing to,
          or buying tickets to events) and an <strong>Organizer</strong> (someone creating and selling tickets to their own
          events). Some sections of these Terms apply to one role specifically — we've labeled those clearly.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">2. Accounts</h2>
      <div className={SECTION_CLASS}>
        <p>
          You need an account to buy from most events, save events, or organize your own — though some ticket purchases and
          free RSVPs support guest checkout without one. You must be at least 18 years old, or the age of majority in your
          jurisdiction, to create an account or make a purchase. You're responsible for keeping your login details secure and
          for everything that happens under your account. Tell us right away at{' '}
          <a href="mailto:hello@eventra.ng">hello@eventra.ng</a> if you think someone else has access to it.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">3. Buying tickets (Attendees)</h2>
      <div className={SECTION_CLASS}>
        <p>
          When you buy a paid ticket or RSVP to a free event, you're entering into a direct arrangement with the Organizer for
          that event — TixArena provides the platform and payment processing, but the Organizer is responsible for actually
          running the event. Ticket prices, capacity, and any age/venue restrictions are set entirely by the Organizer.
        </p>
        <p className="mt-3">
          Each ticket is issued a unique code and QR image used for entry — don't share, resell, or screenshot-share a ticket
          you don't intend the recipient to use, since a ticket can only be scanned in once. We aren't responsible for tickets
          that are lost, stolen, or shared with someone else.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">4. Refunds &amp; cancellations</h2>
      <div className={SECTION_CLASS}>
        <p>
          Refund eligibility for a paid ticket is set by the Organizer on a per-event basis — either "no refunds" or
          "refundable up to a set number of days before the event." You can see an event's specific policy on its event page
          before you buy.
        </p>
        <p className="mt-3">
          Regardless of that policy, you're entitled to a full refund if the Organizer <strong>cancels</strong> the event
          outright. If an event is <strong>postponed</strong> to a new date, your existing ticket stays valid for the new date
          automatically, but you can still request a refund if the new date doesn't work for you.
        </p>
        <p className="mt-3">
          Refund requests are reviewed by our team, not issued automatically — we aim to review them promptly, and approved
          refunds are returned to your original payment method via Paystack.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">5. Organizing events</h2>
      <div className={SECTION_CLASS}>
        <p>
          To sell paid tickets, you'll need to complete an organizer profile — including a bank account for payouts — and get
          approved by our team. Every event you publish also goes through a review before it's visible to the public; we may
          reject an event or request changes if it violates these Terms or looks fraudulent, misleading, or unsafe.
        </p>
        <p className="mt-3">
          You're solely responsible for your event: its accuracy, safety, any permits or licenses it needs, and delivering
          what you advertised. TixArena is a ticketing and discovery platform — we don't run, staff, insure, or guarantee your
          event.
        </p>
        <p className="mt-3">
          <strong>Fees:</strong> TixArena takes a 5% commission on paid ticket sales. The rest is yours, paid out to the bank
          account on your organizer profile after the event, minus any promotion fees you've chosen to pay for extra
          visibility (featured/hero/spotlight placement). Free events and RSVPs carry no fee.
        </p>
        <p className="mt-3">
          If you cancel or need to postpone an event you've published, you must do so through your organizer dashboard so
          existing ticket holders are notified and refunded/rescheduled correctly — not by simply taking the event down or
          going silent.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">6. Promotions</h2>
      <div className={SECTION_CLASS}>
        <p>
          Organizers can pay for a promotion package to get extra visibility for an approved event (e.g. a featured spot on
          the homepage or top of Explore). Promotion fees are separate from and in addition to our ticket-sale commission,
          are non-refundable once the promotion period has started, and don't guarantee any particular number of sales.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">7. Prohibited conduct</h2>
      <div className={SECTION_CLASS}>
        <p>You agree not to:</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>List a fake, misleading, or fraudulent event, or one you don't have the right to host</li>
          <li>Resell tickets at a markup, or use TixArena to launder payments unrelated to a real event</li>
          <li>Attempt to forge, duplicate, or bypass ticket QR codes or check-in scanning</li>
          <li>Scrape, reverse-engineer, or interfere with the Platform's normal operation</li>
          <li>Use another person's payment details, account, or identity without permission</li>
          <li>Post content that's unlawful, hateful, or infringes someone else's rights</li>
        </ul>
        <p className="mt-3">
          Violating these can result in a listing being taken down, an order being refunded/reversed, or an account being
          suspended — see Section 9.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">8. Content you provide</h2>
      <div className={SECTION_CLASS}>
        <p>
          When you upload something to TixArena — a profile photo, an event cover image, gallery photos, a lineup — you keep
          ownership of it, but you're giving us permission to host, display, and resize it as needed to run the Platform
          (e.g. showing your event cover on the homepage or in a promotion). You confirm you have the right to upload it and
          that it doesn't infringe anyone else's rights.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">9. Suspension &amp; termination</h2>
      <div className={SECTION_CLASS}>
        <p>
          You can stop using TixArena and ask us to close your account at any time — email{' '}
          <a href="mailto:hello@eventra.ng">hello@eventra.ng</a>. We may suspend or terminate an account that violates these
          Terms, engages in fraud, or poses a risk to other users, with or without notice depending on severity. Tickets
          already issued for events that already happened aren't affected by a later account closure.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">10. Disclaimers &amp; limitation of liability</h2>
      <div className={SECTION_CLASS}>
        <p>
          TixArena is provided "as is." We work to keep the Platform reliable and payments accurate, but we don't guarantee
          it'll be uninterrupted or error-free, and we aren't responsible for an Organizer's failure to deliver the event
          they advertised. To the fullest extent permitted by law, TixArena's liability for any claim relating to the Platform
          is limited to the amount you paid for the ticket or service in question.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">11. Changes to these Terms</h2>
      <div className={SECTION_CLASS}>
        <p>
          We may update these Terms as TixArena grows — we'll update the effective date above when we do, and for material
          changes we'll make a reasonable effort to let you know (e.g. by email). Continuing to use TixArena after a change
          means you accept the updated Terms.
        </p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">12. Governing law</h2>
      <div className={SECTION_CLASS}>
        <p>These Terms are governed by the laws of the Federal Republic of Nigeria.</p>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">13. Contact</h2>
      <div className={SECTION_CLASS}>
        <p>
          Questions about these Terms? Reach us at <a href="mailto:hello@eventra.ng">hello@eventra.ng</a>. See also our{' '}
          <Link to="/privacy">Privacy Policy</Link> for how we handle your data.
        </p>
      </div>
    </div>
  )
}
