import { TestimonialCard } from '@/components/testimonial-card'
import { TESTIMONIALS } from '@/routes/main/home/data'

export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-16 sm:px-8">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— Real people, real events</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Loved by fans and organizers
      </h2>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {TESTIMONIALS.map((testimonial, i) => (
          <TestimonialCard key={i} {...testimonial} />
        ))}
      </div>
    </section>
  )
}
