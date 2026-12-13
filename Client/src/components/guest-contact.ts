export interface GuestContact {
  name: string
  email: string
  phone: string
}

export const EMPTY_GUEST_CONTACT: GuestContact = { name: '', email: '', phone: '' }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isGuestContactValid(contact: GuestContact): boolean {
  return contact.name.trim().length >= 2 && EMAIL_RE.test(contact.email.trim())
}
