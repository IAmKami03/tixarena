import { api, axiosClient } from '@/lib/api'

export type AttendeeTicketStatus = 'valid' | 'checked_in' | 'cancelled' | 'refunded'

export interface AttendeeTicket {
  _id: string
  code: string
  type: 'free' | 'paid'
  price: number
  attendeeName: string
  attendeeEmail: string
  // Only present for registered buyers (server populates it from the
  // linked user) — guest checkouts have no account/photo, so this is
  // undefined for them and the UI falls back to initials.
  attendee?: { avatarUrl?: string }
  status: AttendeeTicketStatus
  checkedInAt?: string
  ticketType?: { _id: string; name: string }
  createdAt: string
}

export interface AttendeesPage {
  tickets: AttendeeTicket[]
  meta: { currentPage: number; limit: number; total: number; totalPages: number; hasMore: boolean }
  stats: { total: number; checkedIn: number; notIn: number }
}

export type AttendeeStatusFilter = 'all' | 'checked_in' | 'not_in'

export const organizerAttendeesApi = {
  list: (eventId: string, params: { search?: string; status?: AttendeeStatusFilter; page?: number; limit?: number }) =>
    api.get<AttendeesPage>(`/events/${eventId}/attendees`, {
      ...params,
      status: params.status && params.status !== 'all' ? params.status : undefined,
    }),

  // Bypasses the `api` envelope helper — this endpoint returns a raw CSV
  // file (Content-Disposition: attachment), not the { success, body } JSON
  // envelope every other endpoint uses.
  exportCsv: (eventId: string) =>
    axiosClient.get<Blob>(`/events/${eventId}/attendees`, { params: { format: 'csv' }, responseType: 'blob' }),
}
