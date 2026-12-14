import { CreditCard, QrCode, Search } from 'lucide-react'

const STEPS = [
  {
    step: '01 — Find',
    icon: Search,
    heading: 'Discover the good stuff',
    description: 'Browse what\u2019s on near you, filter by vibe, and save the events you\u2019re eyeing.',
  },
  {
    step: '02 — Pay',
    icon: CreditCard,
    heading: 'Pay your way',
    description: 'Card, bank transfer, or USSD. Your money is held safely until the event happens.',
  },
  {
    step: '03 — Enter',
    icon: QrCode,
    heading: 'Show your QR, walk in',
    description: 'Your ticket lives in the app with a QR that can\u2019t be faked. Scan and you\u2019re in.',
  },
]

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-16 sm:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-brand-dark px-6 py-10 text-white sm:px-10 sm:py-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,_rgba(236,72,153,0.15),_transparent_50%)]" />

        <div className="relative grid gap-8 md:grid-cols-2 md:items-start">
          <div>
            <p className="text-xs font-medium tracking-wide text-pink-400 uppercase">— How TixArena works</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              From &ldquo;where&apos;s it happening?&rdquo; to <span className="text-pink-400">inside the gate.</span>
            </h2>
            <p className="mt-3 max-w-md text-sm text-white/60">
              TixArena takes you from discovery to entry — fast, secure, and effortless.
            </p>
          </div>

          <img
            src="/afroq.svg"
            alt="How TixArena works"
            className="aspect-video w-full rounded-xl md:max-w-lg md:justify-self-end"
          />
        </div>

        <div className="relative mt-10 grid gap-8 border-t border-white/10 pt-8 sm:grid-cols-3">
          {STEPS.map(({ step, icon: Icon, heading, description }) => (
            <div key={step}>
              <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-500">
                <Icon className="size-5" />
              </div>
              <p className="mt-4 text-xs font-medium tracking-wide text-pink-400 uppercase">{step}</p>
              <p className="mt-1 font-semibold">{heading}</p>
              <p className="mt-1 text-sm text-white/60">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
