import { api } from '@/lib/api'
import type { ApiEvent } from '@/features/events/types'

export const savedEventsApi = {
  list: () => api.get<ApiEvent[]>('/users/saved-events'),
  save: (eventId: string) => api.post<undefined>(`/users/saved-events/${eventId}`),
  unsave: (eventId: string) => api.delete<undefined>(`/users/saved-events/${eventId}`),
}
