import { Link } from 'react-router'
import ActionBtn from '@/components/ui/action-btn'

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 pb-16 sm:px-8">
      <div className="relative overflow-hidden rounded-3xl">
        <img src="/talk.svg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />

        <div className="relative flex flex-col gap-4 px-6 py-16 sm:px-10 sm:py-20 md:max-w-lg">
          <p className="text-xs font-medium tracking-wide text-amber-400 uppercase">Come build the culture</p>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your next night out starts here.
          </h2>
          <p className="text-white/70">
            Discover an event to attend, or start selling tickets to your own. It only takes a minute.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link to="/explore">
              <ActionBtn text="Find an event" classname="bg-brand-green text-white hover:bg-brand-green/90" />
            </Link>
            <Link to="/contact">
              <ActionBtn text="Talk to us" classname="border border-white/40 bg-transparent text-white hover:bg-white/10" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
