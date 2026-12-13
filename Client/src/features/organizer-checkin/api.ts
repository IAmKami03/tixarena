import { api } from '@/lib/api'
import type { AttendeeTicket } from '@/features/organizer-attendees/api'

export type CheckInResult = 'valid' | 'invalid' | 'already_used'

export interface CheckInResponse {
  result: CheckInResult
  ticket?: AttendeeTicket
  checkedInAt?: string | null
}

export const organizerCheckinApi = {
  checkIn: (eventId: string, code: string) => api.post<CheckInResponse>(`/events/${eventId}/check-in`, { code }),
}
