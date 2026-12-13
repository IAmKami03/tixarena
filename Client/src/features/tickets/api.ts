import { api } from '@/lib/api'
import type { ApiTicket } from '@/features/tickets/types'

export const ticketsApi = {
  myTickets: () => api.get<ApiTicket[]>('/tickets/my-tickets'),
  requestRefund: (ticketId: string, reason?: string) =>
    api.post<undefined>(`/tickets/${ticketId}/refund-request`, { reason }),
  cancelReservation: (ticketId: string) => api.delete<undefined>(`/tickets/${ticketId}/reservation`),

  // "Track my ticket by email" — for a guest who checked out/RSVP'd without
  // an account. requestGuestAccess always returns a generic success message
  // regardless of whether that email actually has tickets (see the backend
  // controller) — don't read anything into its response either way.
  requestGuestAccess: (email: string) => api.post<undefined>('/tickets/guest-access/request', { email }),
  verifyGuestAccess: (email: string, otp: string) => api.post<ApiTicket[]>('/tickets/guest-access/verify', { email, otp }),
  guestTickets: () => api.get<ApiTicket[]>('/tickets/guest-access/tickets'),

  qrCode: (ticketId: string) => api.get<{ qrCodeDataUrl: string }>(`/tickets/${ticketId}/qrcode`),
}
