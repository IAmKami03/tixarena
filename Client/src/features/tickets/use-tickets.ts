import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ticketsApi } from '@/features/tickets/api'

export const myTicketsKey = ['tickets', 'mine'] as const

export function useMyTickets() {
  return useQuery({
    queryKey: myTicketsKey,
    queryFn: () => ticketsApi.myTickets(),
    select: response => response.data,
  })
}

export function useRequestRefund() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ticketId, reason }: { ticketId: string; reason?: string }) =>
      ticketsApi.requestRefund(ticketId, reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myTicketsKey }),
  })
}

export function useCancelReservation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ticketId: string) => ticketsApi.cancelReservation(ticketId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myTicketsKey })
      queryClient.invalidateQueries({ queryKey: guestTicketsKey })
    },
  })
}

export const guestTicketsKey = ['tickets', 'guest'] as const

export function useRequestGuestAccess() {
  return useMutation({
    mutationFn: (email: string) => ticketsApi.requestGuestAccess(email),
  })
}

export function useVerifyGuestAccess() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ email, otp }: { email: string; otp: string }) => ticketsApi.verifyGuestAccess(email, otp),
    onSuccess: ({ data }) => queryClient.setQueryData(guestTicketsKey, { data, message: '' }),
  })
}

// For returning to the page later in the same browser session — the
// verified guestEmail lives in the session cookie already (see
// verifyGuestTicketAccess on the backend), so this just re-lists without
// asking for the code again. 401s (never verified / session expired) are
// treated as "not verified yet" by the page, not an error to surface.
export function useGuestTickets(enabled: boolean) {
  return useQuery({
    queryKey: guestTicketsKey,
    queryFn: () => ticketsApi.guestTickets(),
    select: response => response.data,
    enabled,
    retry: false,
  })
}

/**
 * The actual scannable QR for a ticket — generated server-side (see
 * generateQrCodeDataUrl / getTicketQrCode) so the PNG always encodes
 * exactly the same `code` the door scanner's checkInTicket looks up.
 * Cached long — a ticket's code never changes after issue, so there's no
 * reason to re-fetch this every time the ticket card re-renders.
 */
export function useTicketQrCode(ticketId: string | undefined) {
  return useQuery({
    queryKey: ['tickets', 'qrcode', ticketId],
    queryFn: () => ticketsApi.qrCode(ticketId as string),
    select: response => response.data.qrCodeDataUrl,
    enabled: Boolean(ticketId),
    staleTime: Infinity,
    gcTime: 30 * 60 * 1000,
  })
}
