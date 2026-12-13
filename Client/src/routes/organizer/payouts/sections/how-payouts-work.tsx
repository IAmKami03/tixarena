import { Banknote, Landmark, Lock } from 'lucide-react'
import { Card } from '@/components/ui/card'

const STEPS = [
  { icon: Lock, title: 'Held in escrow', description: 'Ticket money is held safely from the moment of purchase, protecting both you and your attendees.' },
  { icon: Banknote, title: 'Released after the event', description: 'A few days after each event, your earnings become available for payout.' },
  { icon: Landmark, title: 'Paid to your bank', description: 'We send the balance, minus the 5% commission, to your verified Paystack bank account.' },
]

export function HowPayoutsWork() {
  return (
    <Card className="mt-6 gap-4 p-5">
      <p className="text-sm font-semibold text-foreground">How payouts work</p>
      <div className="grid gap-4 sm:grid-cols-3">
        {STEPS.map(step => (
          <div key={step.title} className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-mint text-brand-green">
              <step.icon className="size-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-foreground">{step.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
