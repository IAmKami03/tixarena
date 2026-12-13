import { api } from '@/lib/api'

export interface NotificationPreferences {
  eventReminders: boolean
  weeklyPicks: boolean
  organizerUpdates: boolean
}

export interface OrganizerProfile {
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
  isPayoutReady: boolean
  approvalStatus: 'draft' | 'pending' | 'approved' | 'rejected'
  agreedToTerms?: boolean
  submittedAt?: string
  cacCertificateUrl?: string
  directorIdUrl?: string
  proofOfAddressUrl?: string
}

export interface SanitizedUser {
  _id: string
  fullname: string
  email: string
  phone?: string
  city?: string
  avatarUrl?: string
  notificationPreferences: NotificationPreferences
  role: 'attendee' | 'organizer' | 'admin'
  // Only meaningful when role === 'admin' — see requireAdminTier on the
  // server. Absent for any other role.
  adminRole?: 'owner' | 'admin' | 'support'
  isVerified: boolean
  organizerProfile?: OrganizerProfile
  createdAt: string
}

export interface UpdateProfileInput {
  fullname?: string
  phone?: string
  city?: string
  notificationPreferences?: Partial<NotificationPreferences>
  currentPassword?: string
  newPassword?: string
}

export const authApi = {
  register: (body: { fullname: string; email: string; phone?: string; password: string; role?: 'attendee' | 'organizer' }) =>
    api.post<{ email: string }>('/auth/register', body),

  verifyEmail: (body: { email: string; otp: string }) => api.post<SanitizedUser>('/auth/verify-email', body),

  resendOtp: (body: { email: string }) => api.post<undefined>('/auth/resend-otp', body),

  login: (body: { email: string; password: string; context?: 'attendee' | 'organizer' | 'admin' }) =>
    api.post<SanitizedUser>('/auth/login', body),

  googleAuth: (accessToken: string, role?: 'attendee' | 'organizer') =>
    api.post<SanitizedUser>('/auth/google', { accessToken, role }),

  forgotPassword: (body: { email: string }) => api.post<undefined>('/auth/forgot-password', body),

  resetPassword: (body: { email: string; otp: string; newPassword: string }) =>
    api.post<undefined>('/auth/reset-password', body),

  me: () => api.get<SanitizedUser>('/auth/me'),

  logout: () => api.post<undefined>('/auth/logout'),

  updateProfile: (body: UpdateProfileInput) => api.patch<SanitizedUser>('/users/profile', body),

  uploadAvatar: (file: File) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.postForm<SanitizedUser>('/users/avatar', formData)
  },
}
