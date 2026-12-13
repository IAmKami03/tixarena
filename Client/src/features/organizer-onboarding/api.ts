import { api } from '@/lib/api'
import type { OrganizerProfile, SanitizedUser } from '@/features/auth/api'

export interface Bank {
  name: string
  code: string
}

export interface OrganizerProfileInput {
  businessName?: string
  category?: string
  city?: string
  contactPhone?: string
  publicEmail?: string
  bio?: string
  bankName?: string
  bankCode?: string
  accountNumber?: string
  accountName?: string
  agreedToTerms?: boolean
  cacCertificateUrl?: string
  directorIdUrl?: string
  proofOfAddressUrl?: string
}

export interface UploadedDocument {
  url: string
  publicId: string
}

export const organizerOnboardingApi = {
  getProfile: () => api.get<OrganizerProfile | null>('/organizers/profile'),

  // Both return the full sanitized user (organizerProfile included) so the
  // wizard can prime the auth cache directly instead of refetching /auth/me.
  saveProfile: (body: OrganizerProfileInput) => api.patch<SanitizedUser>('/organizers/profile', body),

  submitForReview: (body: { agreedToTerms: boolean }) => api.post<SanitizedUser>('/organizers/profile/submit', body),

  listBanks: () => api.get<Bank[]>('/organizers/banks'),

  resolveAccount: (body: { accountNumber: string; bankCode: string }) =>
    api.post<{ accountName: string }>('/organizers/resolve-account', body),

  uploadDocument: (file: File) => {
    const formData = new FormData()
    formData.append('document', file)
    return api.postForm<UploadedDocument>('/uploads/organizer-document', formData)
  },
}
