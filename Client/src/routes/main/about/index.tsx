import { QrCode, Shield, Star, Tag, Users, Zap } from 'lucide-react'
import { MapPin } from 'lucide-react'
import { Link } from 'react-router'
import ActionBtn from '@/components/ui/action-btn'
import { Card } from '@/components/ui/card'
import { FinalCta } from '@/components/final-cta'

const PRINCIPLES = [
  {
    icon: Shield,
    heading: 'Trust first',
    description: "A ticket that can't be faked and money that arrives on time. Everything else comes after.",
  },
  {
    icon: Star,
    heading: 'Made for here',
    description: 'Built around how Nigerians really pay and party — not a template borrowed from abroad.',
  },
  {
    icon: Zap,
    heading: 'Simple & fast',
    description: 'Find, pay and get in — in seconds. Powerful for organizers, effortless for fans.',
  },
]

const STATS = [
  { icon: Tag, value: '₦2B+', label: 'Tickets processed' },
  { icon: Users, value: '50k', label: 'Organizers' },
  { icon: QrCode, value: '120k', label: 'Tickets Scanned' },
  { icon: MapPin, value: '18', label: 'Cities & Counting' },
]

export default function About() {
  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-10 sm:px-8">
      {/* Intro */}
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— About Eventra</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-foreground">
            We're fixing how Nigeria buys tickets.
          </h1>
          <p className="mt-4 text-muted-foreground">
            For too long, buying a ticket meant sending a transfer to a stranger and hoping the screenshot
            works at the gate. Eventra replaces that with real payments and a ticket that can't be faked —
            so fans show up with confidence and organizers get paid without stress.
          </p>
          <Link to="/explore" className="mt-5 inline-block">
            <ActionBtn text="Explore events" classname="bg-brand-green text-white hover:bg-brand-green/90" />
          </Link>
        </div>
        <img className="aspect-4/3 hidden md:block w-full rounded-2xl" src="/abo.png" alt="About Eventra" />
      </div>

      {/* Origin story + ticket preview */}
      <div className="mt-20 grid items-center gap-10 md:grid-cols-2">
        <div className="relative">
         <img src="/hapi.png" alt="" className='w-[64%] h-90 md:w-81 md:h-113 rounded-3xl' />
         <img src="/lego.png" alt="" className='w-[50%] h-80 md:w-62 md:h-100 rounded-3xl absolute top-15 left-45 md:top-20 md:left-70 z-10' />
            <img src="/cat.svg" alt="" className=' absolute w-40 h-80 top-[30%] left-34 z-20 md:bottom-[-15] md:left-54 md:w-60 md:h-100 gap-2 p-4 shadow-lg' />         
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Build for the way lagos actually parties
          </h2>
          <div className="mt-4 flex flex-col gap-4 text-muted-foreground">
            <p>
              Eventra started with a simple frustration: the best events in the city were the hardest to buy
              into. Tickets lived in DMs, payments were manual, and fakes were everywhere.
            </p>
            <p>
              So we built one place to discover events, pay the way you already pay — card, transfer, or USSD
              — and hold a ticket you can trust.
            </p>
            <p>For organizers, that means selling more, chasing less, and getting settled on time.</p>
            <p>We're just getting started, and we're building it for the culture.</p>
          </div>
        </div>
      </div>

      {/* Principles */}
      <div className="mt-20">
        <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— What we believe</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Our principles</h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {PRINCIPLES.map(principle => (
            <Card key={principle.heading} className="gap-3 p-5">
              <span className="flex size-9 items-center justify-center rounded-full bg-brand-mint text-brand-green">
                <principle.icon className="size-4" />
              </span>
              <p className="font-semibold text-foreground">{principle.heading}</p>
              <p className="text-sm text-muted-foreground">{principle.description}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
        {STATS.map(stat => (
          <div key={stat.label} className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-brand-mint text-brand-green">
              <stat.icon className="size-5" />
            </span>
            <div>
              <p className="text-lg font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-14">
        <FinalCta
          eyebrow="Come build the culture"
          heading="Ready to join the party?"
          description="Discover your next event, or start selling tickets to your own."
          primaryLabel="Find an event"
          primaryTo="/explore"
          secondaryLabel="Talk to us"
          secondaryTo="/contact"
        />
      </div>
    </div>
  )
}
