import { Calendar, Clock, Loader2, MapPin, type LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import ActionBtn from '@/components/ui/action-btn'
import { useTicketQrCode } from '@/features/tickets/use-tickets'

export interface TicketCardData {
  id: string
  categoryIcon: LucideIcon
  categoryLabel: string
  tierLabel: string
  tierVariant: 'outline' | 'free'
  title: string
  date: string
  time: string
  entryLabel: string
  venue: string
  attendeeName: string
  admits: number
  ticketId: string
  ticketCode: string
  statusNote: string
  secondaryAction?: { label: string; variant: 'destructive' }
}

function MetaItem({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 size-4 text-white/50" />
      <div>
        <p className="text-[10px] tracking-wide text-white/50 uppercase">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  )
}

export function TicketCard({ ticket, onSecondaryAction }: { ticket: TicketCardData; onSecondaryAction?: () => void }) {
  const Icon = ticket.categoryIcon

  return (
    <div>
      <div className="flex flex-col overflow-hidden rounded-2xl shadow-sm sm:flex-row">
        {/* Main stub — dark, holds the event details */}
        <div
          className="flex-1 p-7 text-white"
          style={{ background: 'linear-gradient(to bottom right, #0C5C48, #021713)' }}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium tracking-wide uppercase">
              <Icon className="size-3" />
              {ticket.categoryLabel}
            </span>
            {ticket.tierVariant === 'free' ? (
              <Badge className="bg-amber-500 text-white">{ticket.tierLabel}</Badge>
            ) : (
              <Badge variant="outline" className="border-emerald-400 text-emerald-400">
                {ticket.tierLabel}
              </Badge>
            )}
          </div>

          <h3 className="mt-5 text-2xl font-bold">{ticket.title}</h3>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-3">
            <MetaItem icon={Calendar} label="Date" value={ticket.date} />
            <MetaItem icon={Clock} label="Time" value={ticket.time} />
            <MetaItem icon={MapPin} label="Entry" value={ticket.entryLabel} />
          </div>

          <p className="mt-6 flex items-center gap-1.5 text-xs text-white/60">
            <MapPin className="size-3.5" />
            {ticket.venue} · {ticket.attendeeName} · Admits {ticket.admits}
          </p>
        </div>

        {/* Tear-off stub — QR + ticket id */}
        <div className="flex shrink-0 flex-col items-center gap-4 border-t-2 border-dashed border-border bg-background p-6 sm:w-56 sm:border-t-0 sm:border-l-2">
          <Badge variant="outline" className="rounded-full border-emerald-500 text-emerald-600">
            Admit {ticket.admits}
          </Badge>
          {/* Generated server-side from the ticket's code — see
              generateQrCodeDataUrl on the backend — so this is a real,
              scannable QR, not a placeholder image. */}
          <TicketQrImage ticketId={ticket.id} />
          <div className="w-full border-t border-dashed border-border pt-4 text-center">
            <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Ticket ID</p>
            <p className="text-sm font-bold text-foreground">{ticket.ticketId}</p>
            <p className="text-xs text-muted-foreground">{ticket.ticketCode}</p>
            <p className="mt-1 text-xs text-muted-foreground italic">Non-transferable</p>
            <p className="mt-1 text-xs font-medium text-brand-green">Eventra</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="flex size-3.5 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">✓</span>
          {ticket.statusNote}
        </p>
        <div className="flex gap-2">
          <ActionBtn text="Add to calendar" variant="outline" />
          {ticket.secondaryAction && (
            <ActionBtn
              text={ticket.secondaryAction.label}
              onClick={onSecondaryAction}
              classname="border border-destructive/40 bg-transparent text-destructive hover:bg-destructive/5"
            />
          )}
        </div>
      </div>
    </div>
  )
}

function TicketQrImage({ ticketId }: { ticketId: string }) {
  const { data: qrCodeDataUrl, isLoading } = useTicketQrCode(ticketId)

  if (isLoading || !qrCodeDataUrl) {
    return (
      <div className="flex size-20 items-center justify-center rounded-lg bg-muted">
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return <img src={qrCodeDataUrl} alt="Ticket QR code" className="size-20 object-contain" />
}
