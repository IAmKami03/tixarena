import { Star } from 'lucide-react'
import { STATS } from '@/routes/main/home/data'

export function Stats() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-10 sm:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {STATS.map(stat => (
            <div key={stat.label} className="text-center sm:text-left">
              <p className="flex items-center justify-center gap-1 text-3xl font-bold text-foreground sm:justify-start">
                {stat.icon && <Star className="size-6 fill-amber-500 text-amber-500" />}
                {stat.value}
              </p>
              <p className="mt-1 text-xs tracking-wide text-muted-foreground uppercase">{stat.label}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Powering events for Afro Nation, Tech Week, Comedy Central, Detty December, Group Therapy
        </p>
      </div>
    </section>
  )
}
