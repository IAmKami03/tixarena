import { useState } from 'react'
import { toast } from 'react-toastify'
import { cn } from '@/lib/utils'
import { TicketCard } from '@/components/ticket-card'
import { mapTicketToCard } from '@/features/tickets/adapters'
import { useCancelReservation, useMyTickets, useRequestRefund } from '@/features/tickets/use-tickets'

const TABS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
] as const

export default function MyTickets() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]['key']>('upcoming')
  const { data: tickets, isLoading, isError } = useMyTickets()
  const refundMutation = useRequestRefund()
  const cancelMutation = useCancelReservation()

  // Captured once per mount — render must stay pure for the React Compiler.
  const [now] = useState(() => Date.now())
  const upcoming = (tickets ?? []).filter(t => new Date(t.event.startDate).getTime() >= now)
  const past = (tickets ?? []).filter(t => new Date(t.event.startDate).getTime() < now)
  const activeTickets = activeTab === 'upcoming' ? upcoming : past

  const handleSecondaryAction = (ticketId: string, type: 'free' | 'paid') => {
    // No confirmation dialog component exists in the UI kit yet — a native
    // confirm() is a deliberate stopgap for a destructive, hard-to-undo
    // action, not a final design choice.
    const confirmed = window.confirm(
      type === 'paid' ? 'Request a refund for this ticket?' : 'Cancel this RSVP and release your spot?'
    )
    if (!confirmed) return

    if (type === 'paid') {
      refundMutation.mutate(
        { ticketId },
        {
          onSuccess: () => toast.success('Refund request submitted — an admin will review it shortly.'),
          onError: (err: Error) => toast.error(err.message || "Couldn't submit that refund request. Try again."),
        }
      )
    } else {
      cancelMutation.mutate(ticketId, {
        onSuccess: () => toast.success('Reservation cancelled.'),
        onError: (err: Error) => toast.error(err.message || "Couldn't cancel that reservation. Try again."),
      })
    }
  }

  return (
    <div className="mx-auto max-w-6xl py-10 pl-5 pr-5 sm:pl-8 sm:pr-8 xl:max-w-[1320px] xl:pr-[4.96875rem]">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— Your account</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-foreground">My tickets</h1>

      <div className="mt-6 flex gap-6 border-b border-border">
        {TABS.map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'border-b-2 pb-3 text-sm font-medium text-muted-foreground transition-colors',
              activeTab === tab.key ? 'border-foreground text-foreground' : 'border-transparent hover:text-foreground'
            )}
          >
            {tab.label} {tab.key === 'upcoming' ? `(${upcoming.length})` : `(${past.length})`}
          </button>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-12">
        {isError && <p className="py-10 text-center text-sm text-destructive">Couldn't load your tickets. Try refreshing.</p>}

        {isLoading && <p className="py-10 text-center text-sm text-muted-foreground">Loading your tickets…</p>}

        {!isLoading &&
          !isError &&
          (activeTickets.length > 0 ? (
            activeTickets.map(ticket => {
              const card = mapTicketToCard(ticket)
              return (
                <div key={ticket._id}>
                  <TicketCard ticket={card} />
                  {card.secondaryAction && (
                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        disabled={
                          (ticket.type === 'paid' && refundMutation.isPending && refundMutation.variables?.ticketId === ticket._id) ||
                          (ticket.type === 'free' && cancelMutation.isPending && cancelMutation.variables === ticket._id)
                        }
                        onClick={() => handleSecondaryAction(ticket._id, ticket.type)}
                        className="text-xs font-medium text-destructive hover:underline disabled:opacity-50"
                      >
                        {card.secondaryAction.label}
                      </button>
                    </div>
                  )}
                </div>
              )
            })
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">No {activeTab} tickets yet.</p>
          ))}
      </div>
    </div>
  )
}
