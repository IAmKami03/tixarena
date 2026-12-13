import { Hero } from '@/routes/main/home/sections/hero'
import { Stats } from '@/routes/main/home/sections/stats'
import { BrowseByVibe } from '@/routes/main/home/sections/browse-by-vibe'
import { FeaturedThisWeek } from '@/routes/main/home/sections/featured-this-week'
import { HowItWorks } from '@/routes/main/home/sections/how-it-works'
import { ForOrganizersTeaser } from '@/routes/main/home/sections/for-organizers-teaser'
import { Testimonials } from '@/routes/main/home/sections/testimonials'
import { Faq } from '@/routes/main/home/sections/faq'
import { FinalCta } from '@/components/final-cta'
import { FeatureShowcase } from '@/components/feature-showcase'
import { Reveal } from '@/components/motion/reveal'
import { useSpotlightEvents } from '@/features/events/use-events'
import { mapEventToCard } from '@/features/events/adapters'
import { useSavedEvents, useToggleSaveEvent } from '@/features/saved-events/use-events'

export default function Home() {
  // Hero and Featured This Week are each promotion-gated to their own
  // package(s) — see PLACEMENT_PACKAGES in event.controller.ts — so they're
  // two separate queries now, not one shared "trending" list. Either can
  // legitimately come back empty when nobody's currently promoting that
  // placement; both sections already render nothing/an empty-state message
  // in that case.
  const { data: heroData, isLoading: heroLoading } = useSpotlightEvents('hero', 3)
  const { data: featuredData, isLoading: featuredLoading } = useSpotlightEvents('featured', 8)
  const heroEvents = (heroData?.events ?? []).map(mapEventToCard)
  const featuredEvents = (featuredData?.events ?? []).map(mapEventToCard)

  // Same save state shared with Explore/Saved Events — Home's cards never
  // had a save button wired up before (EventCard just didn't get saved/
  // onToggleSave passed), not merely a fake local one like Explore had.
  const { data: savedEvents } = useSavedEvents()
  const { toggle } = useToggleSaveEvent()
  const savedIds = new Set((savedEvents ?? []).map(e => e._id))

  return (
    <>
      {/* Hero stays un-wrapped — it's above the fold on load, so a
          scroll-triggered reveal would never actually get to play. */}
      <Hero events={heroEvents} isLoading={heroLoading} savedIds={savedIds} onToggleSave={toggle} />
      <Reveal>
        <Stats />
      </Reveal>
      <Reveal>
        <BrowseByVibe />
      </Reveal>
      <Reveal>
        <FeaturedThisWeek events={featuredEvents} isLoading={featuredLoading} savedIds={savedIds} onToggleSave={toggle} />
      </Reveal>

      <div className="mx-auto flex max-w-6xl xl:max-w-[1440px] flex-col gap-20 px-5 py-16 sm:px-8">
        <Reveal>
          <FeatureShowcase
            variant="colored"
            eyebrow="FOR FANS"
            heading="Discover events you'll actually love."
            description="A feed tuned to your city and your taste. Filter by vibe, price, or date, and save the ones you're eyeing for later."
            image="/phone1.svg"
            bullets={[
              'Smart search across events, artists and venues',
              'Filter by category, date, and price in a tap',
              'Save events and get reminders before they sell out',
            ]}
          />
        </Reveal>

        <Reveal>
          <FeatureShowcase
            variant="default"
            reverse
            eyebrow="CHECKOUT IN SECONDS"
            heading="Pay your way — card, transfer, or USSD."
            description="Buy in a few taps with the method you already use. Your money is held safely until the event actually happens."
            image="/phone2.svg"
            bullets={[
              'Card, bank transfer and USSD, powered by Paystack',
              'No hidden fees — you see the total before you pay',
              'Instant confirmation and receipt',
            ]}
          />
        </Reveal>

        <Reveal>
          <FeatureShowcase
            variant="colored"
            eyebrow="TRUST BUILT IN"
            heading="A ticket that can't be faked."
            description="Every ticket is unique, easy to verify, and impossible to reuse — for your peace of mind and the organizer's."
            image="/phone3.svg"
            bullets={[
              'Unique, one-time-use QR per ticket',
              'Lives in the app — works offline once loaded',
              'Scanned in seconds at the gate',
            ]}
          />
        </Reveal>
      </div>

      <Reveal>
        <HowItWorks />
      </Reveal>
      <Reveal>
        <ForOrganizersTeaser />
      </Reveal>
      <Reveal>
        <Testimonials />
      </Reveal>
      <Reveal>
        <Faq />
      </Reveal>
      <Reveal>
        <FinalCta
          eyebrow="Come build the culture"
          heading="Your next night out starts here."
          description="Discover an event to attend, or start selling tickets to your own. It only takes a minute."
          primaryLabel="Find an event"
          primaryTo="/explore"
          secondaryLabel="Talk to us"
          secondaryTo="/contact"
        />
      </Reveal>
    </>
  )
}
