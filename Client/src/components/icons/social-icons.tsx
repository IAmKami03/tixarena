export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  )
}

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M15 8.5h2V5.2c-.35-.05-1.54-.15-2.94-.15-2.91 0-4.9 1.78-4.9 5.06v2.7H6.2v3.7h2.96V21h3.7v-4.47h2.85l.45-3.7h-3.3v-2.35c0-1.07.29-1.8 1.84-1.8Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 4l7.2 9.4L4.4 20h1.9l6-6.8 4.6 6.8H20l-7.6-9.9L19.6 4h-1.9l-5.6 6.3L8 4H4Zm2.8 1.4h2l9 12.2h-2l-9-12.2Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="7.3" cy="8" r="1.3" fill="currentColor" />
      <path d="M7.3 10.8v6.2M11.5 17v-3.6c0-1.6 1-2.2 2-2.2s1.8.7 1.8 2.2V17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M11.5 10.8V17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
