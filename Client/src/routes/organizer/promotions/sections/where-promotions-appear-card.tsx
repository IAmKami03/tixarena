import { CheckCircle2, Star, TrendingUp } from 'lucide-react'
import { Card } from '@/components/ui/card'

const PLACEMENTS = [
  { icon: Star, text: 'A Featured Events band on the landing page' },
  { icon: TrendingUp, text: 'The top of Explore and relevant category results' },
  { icon: CheckCircle2, text: 'A clear "Featured" label, so ranking stays honest' },
]

export function WherePromotionsAppearCard() {
  return (
    <Card className="gap-4 p-5">
      <p className="text-sm font-semibold text-foreground">Where promoted events appear</p>
      <div className="flex flex-col gap-3">
        {PLACEMENTS.map(item => (
          <div key={item.text} className="flex items-start gap-2.5">
            <item.icon className="mt-0.5 size-4 shrink-0 text-brand-green" />
            <p className="text-sm text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </div>
      <div className="rounded-lg bg-brand-mint p-3 text-xs text-brand-green">
        Only events that are already published and approved can be promoted. Drafts, pending, and rejected events
        aren't eligible.
      </div>
    </Card>
  )
}
