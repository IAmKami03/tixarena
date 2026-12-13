// Category photography, keyed by (a keyword found in) the category's slug —
// there's no photo shoot per DB category, so this is a best-effort visual
// match. `getCategoryImage` below falls back to an ImagePlaceholder for any
// category slug that doesn't match one of these (e.g. 'networking', 'workshop').
const CATEGORY_IMAGES: Record<string, string> = {
  music: '/categories/concerts.jpg',
  conference: '/categories/confe.png',
  tech: '/categories/tech.jpg',
  comedy: '/categories/comedy.jpg',
  sports: '/categories/sports.jpg',
  arts: '/categories/arts.jpg',
  theatre: '/categories/arts.jpg',
  food: '/categories/food.jpg',
  drink: '/categories/food.jpg',
  party: '/categories/parties.jpg',
  parties: '/categories/parties.jpg',
}

export function getCategoryImage(slug: string): string | undefined {
  const keyword = Object.keys(CATEGORY_IMAGES).find(k => slug.includes(k))
  return keyword ? CATEGORY_IMAGES[keyword] : undefined
}

export const STATS = [
  { value: '2B+', label: 'Ticket processed' },
  { value: '500+', label: 'Organizers' },
  { value: '120k+', label: 'Tickets scanned' },
  { value: '4.9', label: 'Average rating', icon: true },
]

export const TESTIMONIALS = [
  {
    quote:
      "I sold out my show and the money hit my account in three days. No stress, no screenshots — I'm never going back to DMs.",
    name: 'Tolu Adeyemi',
    role: 'Comedy promoter · Lagos',
  },
  {
    quote:
      "I sold out my show and the money hit my account in three days. No stress, no screenshots — I'm never going back to DMs.",
    name: 'Tolu Adeyemi',
    role: 'Comedy promoter · Lagos',
  },
  {
    quote: 'Paid with a transfer, my ticket showed up in the app instantly, and it scanned first try at the gate. Clean experience.',
    name: 'Chidi Okafor',
    role: 'Attendee · Lagos',
  },
]

export const FAQS = [
  {
    question: 'How do I pay for a ticket?',
    answer: 'Card, bank transfer, or USSD — all powered by Paystack. You see the full total before you pay, with no hidden fees.',
  },
  {
    question: 'Are my tickets safe from fakes?',
    answer: 'Every ticket has a unique, one-time-use QR code. Once scanned, it cannot be reused — so a screenshot can never work twice.',
  },
  {
    question: 'Can I get a Refund?',
    answer: 'Refund eligibility depends on the event organizer\u2019s refund policy, shown before you pay. If the event is cancelled, refunds are automatic.',
  },
  {
    question: 'How do organizers get paid?',
    answer: 'Payouts are sent to your bank account a few days after your event — no chasing transfers.',
  },
  {
    question: 'Is it free to create an event?',
    answer: 'Yes — free events are always free. Paid events only cost a 5% fee per ticket sold, nothing upfront.',
  },
]
