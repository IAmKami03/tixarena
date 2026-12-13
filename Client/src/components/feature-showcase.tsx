import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

type FeatureShowcaseProps = {
  eyebrow: string
  heading: string
  description: string
  bullets: string[]
  image: string
  reverse?: boolean
  variant?: 'default' | 'colored'
}

export function FeatureShowcase({
  eyebrow,
  heading,
  description,
  bullets,
  image,
  reverse = false,
  variant = 'default',
}: FeatureShowcaseProps) {
  const isColored = variant === 'colored'

  return (
    <div
      className={cn(
        'relative grid items-center gap-10 px-6 py-16 md:grid-cols-2 md:gap-26 md:px-25',
        // Full-bleed background trick: negative margin cancels out the
        // parent's own padding so this section's background reaches edge
        // to edge instead of stopping at the parent's content box. This
        // MUST match the parent's actual padding exactly (Home renders
        // this inside a `px-5 sm:px-8` container) — a mismatch here is
        // exactly what caused a 48px page-wide horizontal overflow at lg
        // before (parent only had 32px of padding to give back, this was
        // asking for 80px). If that parent's padding ever changes, this
        // needs to change with it.
        isColored ? 'bg-muted -mx-5 sm:-mx-8' : 'bg-background'
      )}
    >
      <div className={cn(reverse && 'md:order-2')}>
        <p className="text-xs font-medium tracking-wide text-[#F5A524] uppercase">
          — {eyebrow}
        </p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {heading}
        </h3>
        <p className="mt-3 max-w-md text-muted-foreground">{description}</p>

        <ul className="mt-5 flex flex-col gap-3">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex items-start gap-2.5 text-sm text-foreground">
              <Check className="mt-0.5 size-4 shrink-0 text-brand-green" />
              {bullet}
            </li>
          ))}
        </ul>
      </div>

      <div className={cn('flex justify-center', reverse && 'md:order-1')}>
        <img src={image} alt={heading} className="w-full max-w-64" />
      </div>
    </div>
  )
}
