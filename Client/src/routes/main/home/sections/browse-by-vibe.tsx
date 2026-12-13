import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { CategoryCard } from '@/components/category-card'
import { CategoryCardSkeleton } from '@/components/event-card-skeleton'
import { getCategoryImage } from '@/routes/main/home/data'
import { useCategories } from '@/features/events/use-events'

export function BrowseByVibe() {
  const { data: categories, isLoading } = useCategories()

  // Most-active categories first, capped at 8 so the grid stays a clean
  // 2x4 / 4x2 — this is "browse by vibe", not the full category list
  // (that's what the Explore sidebar's checkboxes are for).
  const topCategories = [...(categories ?? [])]
    .sort((a, b) => (b.eventCount ?? 0) - (a.eventCount ?? 0))
    .slice(0, 8)

  if (!isLoading && topCategories.length === 0) return null

  return (
    <section className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-16 sm:px-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— Something for everyone</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Browse by vibe</h2>
        </div>
        <Link
          to="/explore"
          className="hidden shrink-0 items-center gap-1 text-sm font-medium text-brand-green hover:underline sm:flex"
        >
          All Categories <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <CategoryCardSkeleton key={i} />)
          : topCategories.map(category => (
              <CategoryCard
                key={category._id}
                name={category.name}
                image={getCategoryImage(category.slug)}
                eventCount={category.eventCount ?? 0}
                href={`/explore?category=${category._id}`}
              />
            ))}
      </div>
    </section>
  )
}
