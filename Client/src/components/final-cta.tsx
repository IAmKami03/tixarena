import { Link } from 'react-router'
import ActionBtn from '@/components/ui/action-btn'

export function FinalCta({
  eyebrow,
  heading,
  description,
  primaryLabel,
  primaryTo,
  secondaryLabel,
  secondaryTo,
}: {
  eyebrow: string
  heading: string
  description: string
  primaryLabel: string
  primaryTo: string
  secondaryLabel: string
  secondaryTo: string
}) {
  return (
    <section className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 pb-16 sm:px-8">
      <div className="relative overflow-hidden rounded-3xl">
        <img src="/talk.svg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/90 via-brand-dark/60 to-brand/10" />

        <div className="relative flex flex-col gap-4 px-6 py-16 sm:px-10 sm:py-20 md:max-w-lg">
          <p className="text-xs font-medium tracking-wide text-pink-400 uppercase">{eyebrow}</p>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{heading}</h2>
          <p className="text-white/70">{description}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link to={primaryTo}>
              <ActionBtn text={primaryLabel} classname="bg-brand text-white hover:bg-brand/90" />
            </Link>
            <Link to={secondaryTo}>
              <ActionBtn text={secondaryLabel} classname="border border-white/40 bg-transparent text-white hover:bg-white/10" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
