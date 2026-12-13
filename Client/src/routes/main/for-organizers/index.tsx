import { Link } from 'react-router'
import { Camera, PenLine, ShieldCheck, Tag, Wallet, Zap } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { FinalCta } from '@/components/final-cta'
import { useCurrentUser } from '@/features/auth/use-auth'

const DASHBOARD_FEATURES = [
  {
    icon: PenLine,
    title: 'Create in minutes',
    description: 'A polished event page with ticket types, published in a few clicks.',
  },
  {
    icon: ShieldCheck,
    title: 'Real payments',
    description: 'Cards, transfer and USSD. Money held safely until the event.',
  },
  {
    icon: Camera,
    title: 'Scan at the gate',
    description: 'Check guests in fast with QR scanning — even offline.',
  },
  {
    icon: Zap,
    title: 'Get paid fast',
    description: 'Automatic payout to your bank a few days after the event.',
  },
]

const PRICING_BULLETS = [
  {
    icon: Tag,
    title: 'Free events cost nothing',
    description: 'You only pay a small fee on paid tickets.',
  },
  {
    icon: Wallet,
    title: 'Card, bank transfer and USSD included',
    description: 'Multiple payment options for you and your attendees.',
  },
  {
    icon: Wallet,
    title: 'Automatic payout',
    description: 'Get paid automatically a few days after your events.',
  },
  {
    icon: Camera,
    title: 'Gate scanning & attendee list included',
    description: 'Smart check-in and real-time attendee tracking.',
  },
]

export default function ForOrganizers() {
  const { user } = useCurrentUser()
  const isOrganizer = user?.role === 'organizer'

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 pt-16 pb-14 text-center sm:px-6">
        <p className="text-xs font-medium tracking-wide text-amber-500 uppercase">— For organizers</p>
        <h1 className="mt-3 text-4xl leading-[1.1] font-extrabold tracking-tight text-foreground sm:text-5xl">
          Sell tickets. <span className="text-brand-green">Get paid.</span> No stress.
        </h1>
        <p className="mx-auto mt-4 w-[516px] max-w-xl text-muted-foreground">
          Publish a polished event in minutes, sell with real payments, check guests in at the gate and get settled
          a few days later — all from one place.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to={isOrganizer ? '/organizer' : '/organizer/auth/register'}>
            <ActionBtn
              text={isOrganizer ? 'Go to dashboard →' : "Start selling — it's free →"}
              classname="bg-brand-green text-white hover:bg-brand-green/90 w-full h-12 "
            />
          </Link>
          <Link to="/contact">
            <ActionBtn text="Talk to us" classname="border border-border bg-transparent text-foreground hover:bg-muted w-full h-12" />
          </Link>
        </div>

        <div className="mt-6 flex flex-col items-center gap-1.5">
         <img src="/trus.png" alt="" className='py-6' />
        </div>

        <div className="mt-10 ">
        <img src="/dash.png" alt="" className='w-full h-full object-cover mx-auto aspect-16/10 w-full max-w-3xl rounded-2xl border border-border shadow-2xl' />
        </div>
      </section>

      {/* Everything you need */}
      <section className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-16 sm:px-8">
        <div className="text-center">
          <p className="text-xs font-medium tracking-wide text-amber-500 uppercase">— Everything you need</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">One dashboard, end to end</h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DASHBOARD_FEATURES.map(feature => (
            <div key={feature.title} className="rounded-2xl border border-border p-5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-brand-mint text-brand-green">
                <feature.icon className="size-4" />
              </span>
              <p className="mt-3 font-semibold text-foreground">{feature.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 pb-16 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
          <div className="rounded-2xl border border-border p-6 sm:p-8">
            <p className="text-xs font-medium tracking-wide text-amber-500 uppercase">— Simple, honest pricing</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Only pay when you sell
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {PRICING_BULLETS.map(bullet => (
                <div key={bullet.title} className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-mint text-brand-green">
                    <bullet.icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{bullet.title}</p>
                    <p className="text-xs text-muted-foreground">{bullet.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border p-8 text-center">
            <div
              className="flex size-32 shrink-0 items-center justify-center rounded-full"
              style={{ background: 'conic-gradient(var(--color-brand-green) 0% 100%)' }}
            >
              <div className="flex size-28 flex-col items-center justify-center gap-0.5 rounded-full bg-background">
                <Tag className="size-4 text-brand-green" />
                <span className="text-2xl font-extrabold text-foreground">5%</span>
                <span className="text-[10px] text-muted-foreground">/ paid ticket</span>
              </div>
            </div>
            <p className="max-w-40 text-xs text-muted-foreground">
              That's it — no set up fees, no monthly charges, no surprises.
            </p>
            <Link to={isOrganizer ? '/organizer' : '/organizer/auth/register'}>
              <ActionBtn
                text={isOrganizer ? 'Go to dashboard' : 'Create your first event'}
                classname="bg-brand-green text-white hover:bg-brand-green/90"
              />
            </Link>
          </div>
        </div>
      </section>

      <FinalCta
        eyebrow="TAKES ABOUT 5 MINUTES"
        heading="Your event, live today."
        description="Set up your organizer account, add your tickets and share one link. We'll handle the payments, the gate and the payout."
        primaryLabel={isOrganizer ? 'Go to dashboard' : 'Become an organizer'}
        primaryTo={isOrganizer ? '/organizer' : '/organizer/auth/register'}
        secondaryLabel="Contact sale"
        secondaryTo="/contact"
      />
    </div>
  )
}
