import { useState } from 'react'
import { Loader2, MailCheck } from 'lucide-react'
import { toast } from 'react-toastify'
import ActionBtn from '@/components/ui/action-btn'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { OtpInput } from '@/components/ui/otp-input'
import { TicketCard } from '@/components/ticket-card'
import { mapTicketToCard } from '@/features/tickets/adapters'
import {
  useCancelReservation,
  useGuestTickets,
  useRequestGuestAccess,
  useRequestRefund,
  useVerifyGuestAccess,
} from '@/features/tickets/use-tickets'

/**
 * For someone who bought/reserved without an account — lets them find
 * their ticket by email instead of needing the confirmation email to have
 * arrived. See requestGuestTicketAccess/verifyGuestTicketAccess in
 * ticket.controller.ts. Once verified, cancel/refund on this page reuse
 * the exact same hooks My Tickets uses — they work here too because the
 * backend's ownership check (ticketBelongsToRequester) accepts a verified
 * guest session the same way it accepts a logged-in one.
 */
export default function TrackTickets() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [codeSent, setCodeSent] = useState(false)

  // If this browser already verified earlier in the session, skip straight
  // to the ticket list — no need to ask for the code again.
  const existingSession = useGuestTickets(true)
  const requestAccess = useRequestGuestAccess()
  const verifyAccess = useVerifyGuestAccess()
  const refundMutation = useRequestRefund()
  const cancelMutation = useCancelReservation()

  const tickets = verifyAccess.data?.data ?? existingSession.data
  const isVerified = Boolean(tickets)

  const handleSendCode = () => {
    if (!email.trim()) return
    requestAccess.mutate(email.trim().toLowerCase(), {
      onSuccess: () => {
        setCodeSent(true)
        toast.success("If that email has tickets, we've sent a code.")
      },
      onError: (err: Error) => toast.error(err.message),
    })
  }

  const handleVerify = () => {
    verifyAccess.mutate(
      { email: email.trim().toLowerCase(), otp },
      { onError: (err: Error) => toast.error(err.message) }
    )
  }

  const handleSecondaryAction = (ticketId: string, type: 'free' | 'paid') => {
    const confirmed = window.confirm(
      type === 'paid' ? 'Request a refund for this ticket?' : 'Cancel this RSVP and release your spot?'
    )
    if (!confirmed) return
    if (type === 'paid') {
      refundMutation.mutate({ ticketId })
    } else {
      cancelMutation.mutate(ticketId)
    }
  }

  if (existingSession.isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (isVerified) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— Track your tickets</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-foreground">Your tickets</h1>

        <div className="mt-8 flex flex-col gap-10">
          {tickets!.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No tickets found for this email.</p>
          ) : (
            tickets!.map(ticket => {
              const card = mapTicketToCard(ticket)
              return (
                <div key={ticket._id}>
                  <TicketCard ticket={card} />
                  {card.secondaryAction && (
                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleSecondaryAction(ticket._id, ticket.type)}
                        className="text-xs font-medium text-destructive hover:underline"
                      >
                        {card.secondaryAction.label}
                      </button>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— Track your tickets</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground">Find your tickets</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Bought or reserved without an account? Enter the email you used and we'll send you a code to view and manage
        your tickets — even if the confirmation email never arrived.
      </p>

      {!codeSent ? (
        <div className="mt-6 flex flex-col gap-4">
          <div>
            <Label htmlFor="track-email" className="text-xs tracking-wide text-muted-foreground uppercase">
              Email
            </Label>
            <Input
              id="track-email"
              type="email"
              placeholder="eg you@email.com"
              className="mt-1.5"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <ActionBtn
            text="Send code"
            loading={requestAccess.isPending}
            disabled={!email.trim()}
            onClick={handleSendCode}
            classname="w-full h-11 bg-brand-green text-white hover:bg-brand-green/90"
          />
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-xl bg-brand-mint p-4 text-sm text-brand-green">
            <MailCheck className="mt-0.5 size-4 shrink-0" />
            <p>
              If <span className="font-medium">{email}</span> has any tickets, a 6-digit code is on its way. Enter it
              below.
            </p>
          </div>

          <OtpInput value={otp} onChange={setOtp} autoFocus />

          <ActionBtn
            text="Verify & view tickets"
            loading={verifyAccess.isPending}
            disabled={otp.length !== 6}
            onClick={handleVerify}
            classname="w-full h-11 bg-brand-green text-white hover:bg-brand-green/90"
          />

          <button
            type="button"
            onClick={handleSendCode}
            disabled={requestAccess.isPending}
            className="text-center text-sm font-medium text-brand-green disabled:opacity-50"
          >
            Resend code
          </button>
        </div>
      )}
    </div>
  )
}
