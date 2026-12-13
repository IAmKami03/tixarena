import { api } from '@/lib/api'
import type { ApiLineupMember } from '@/features/events/types'
import type { ApiMyEvent, ApiTicketType, EventDashboard, EventInput, MyEventsPage, TicketTypeInput } from '@/features/organizer-events/types'

export const organizerEventsApi = {
  // High limit — the events list page filters/searches client-side rather
  // than round-tripping per filter change; organizers don't have anywhere
  // near enough events for that to matter.
  listMine: (page = 1, limit = 200) => api.get<MyEventsPage>('/events/mine', { page, limit }),

  getById: (eventId: string) => api.get<ApiMyEvent>(`/events/mine/${eventId}`),

  create: (input: EventInput) => api.post<ApiMyEvent>('/events', input),

  update: (eventId: string, input: EventInput) => api.patch<ApiMyEvent>(`/events/${eventId}`, input),

  submit: (eventId: string) => api.post<ApiMyEvent>(`/events/${eventId}/submit`, {}),

  delete: (eventId: string) => api.delete<undefined>(`/events/${eventId}`),

  duplicate: (eventId: string) => api.post<ApiMyEvent>(`/events/${eventId}/duplicate`, {}),

  cancel: (eventId: string, reason: string) => api.patch<ApiMyEvent>(`/events/${eventId}/cancel`, { reason }),

  postpone: (eventId: string, input: { newStartDate: string; reason?: string }) =>
    api.patch<ApiMyEvent>(`/events/${eventId}/postpone`, input),

  getDashboard: (eventId: string) => api.get<EventDashboard>(`/events/${eventId}/dashboard`),

  uploadCoverImage: (file: File) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.postForm<{ url: string; publicId: string }>('/uploads/event-cover', formData)
  },

  uploadLineupPhoto: (file: File) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.postForm<{ url: string; publicId: string }>('/uploads/lineup-photo', formData)
  },

  uploadGalleryPhoto: (file: File) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.postForm<{ url: string; publicId: string }>('/uploads/gallery-photo', formData)
  },

  updateLineup: (eventId: string, lineup: ApiLineupMember[]) =>
    api.patch<EventDashboard['event']>(`/events/${eventId}/lineup`, {
      // Strip the client-generated temp ids off any brand-new entries —
      // the server assigns real ones on save; existing entries keep their
      // real _id, which the server doesn't need either since the whole
      // array is replaced wholesale (see updateEventLineup).
      lineup: lineup.map(({ name, role, imageUrl }) => ({ name, role, imageUrl })),
    }),

  listTicketTypes: (eventId: string) => api.get<ApiTicketType[]>(`/events/${eventId}/ticket-types`),

  createTicketType: (eventId: string, input: TicketTypeInput) =>
    api.post<ApiTicketType>(`/events/${eventId}/ticket-types`, input),

  updateTicketType: (eventId: string, ticketTypeId: string, input: TicketTypeInput) =>
    api.patch<ApiTicketType>(`/events/${eventId}/ticket-types/${ticketTypeId}`, input),

  deleteTicketType: (eventId: string, ticketTypeId: string) =>
    api.delete<undefined>(`/events/${eventId}/ticket-types/${ticketTypeId}`),
}
