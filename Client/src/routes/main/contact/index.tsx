import { ArrowUpRight, Mail, MapPin, Phone, Star } from 'lucide-react'
import { toast } from 'react-toastify'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import ActionBtn from '@/components/ui/action-btn'
import { FacebookIcon, InstagramIcon, LinkedinIcon, XIcon } from '@/components/icons/social-icons'

const OFFICE_ADDRESS = 'No. 1 Ogunlesi Street (Off Awoyokun Street), Onipanu, Lagos, Nigeria'
const MAP_QUERY = `Eventra HQ, ${OFFICE_ADDRESS}`
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`

const CONTACT_INFO = [
  { icon: Mail, label: 'Email', value: 'hello@eventra.ng', href: 'mailto:hello@eventra.ng' },
  { icon: Phone, label: 'Phone', value: '+234 800 000 0000', href: 'tel:+2348000000000' },
  { icon: MapPin, label: 'Office', value: OFFICE_ADDRESS, href: MAPS_URL },
]

// lucide-react in this project doesn't ship brand logos — see components/icons/social-icons.tsx
const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com', Icon: InstagramIcon },
  { label: 'Facebook', href: 'https://facebook.com', Icon: FacebookIcon },
  { label: 'X', href: 'https://x.com', Icon: XIcon },
  { label: 'LinkedIn', href: 'https://linkedin.com', Icon: LinkedinIcon },
]

export default function Contact() {
  // No contact-form endpoint exists on the backend yet — this stays a UI
  // stub (clear toast, not a fake "message sent") until one does.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast.info("This form isn't connected yet — email hello@eventra.ng in the meantime.")
  }

  return (
    <div className="mx-auto max-w-6xl xl:max-w-[1320px] px-5 py-10 sm:px-8">
      <p className="text-xs font-medium tracking-wide text-amber-500 uppercase">— Contact</p>
      <h1 className="mt-2  max-w-md text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
        Let's make <span className="text-brand-green italic">something</span> unforgettable.
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Questions, press, partnerships or need a hand with an event? Send us a message and we'll get back within
        a day.
      </p>

      <div className="mt-4 flex lg:grid flex-col gap-8 lg:gap-6 relative rounded-4xl lg:grid-cols-2 lg:items-stretch">
        <div className="absolute top-0 -left-2 z-20 lg:-left-6 lg:top-0">
           <img src="/events/vip.svg" alt="" className="lg:h-20 h-15 z-10" />
          </div>
        {/* Photo / stats card */}
        <div className="relative top-5 overflow-hidden h-140  rounded-4xl">
          <img src="/cont.png" alt="Crowd at an Eventra event" className=" inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/10" />

         <Badge className="absolute top-5 right-5 gap-1 bg-white/95 px-2.5 py-1 text-neutral-900">
  <Star className="size-3 fill-amber-500 text-amber-500" /> 4.9 · 12k reviews
</Badge>

          <div className="absolute bottom-5 left-5 text-white">
            <p className="text-xs font-semibold tracking-wide text-amber-400 uppercase">Now trending</p>
            <p className="mt-1 text-xl font-bold">6,214 events · 42 cities</p>
          </div>
        </div>

        {/* Form card */}
        <Card className="ade gap-5 p-6 lg:relative lg:-top-25">
          <Badge className="w-fit bg-brand-mint text-brand-green">Send a message</Badge>

          <div>
            <h2 className="text-xl font-bold text-foreground">How can we help?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Tell us a little about you and what you're working on.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="firstName">First name</Label>
                <Input id="firstName" placeholder="e.g Ada" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="lastName">Last name</Label>
                <Input id="lastName" placeholder="e.g Okafor" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="eg you@email.com" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="General enquiry" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" placeholder="Let's know what's up..." rows={4} />
            </div>

            <ActionBtn type="submit" text="Send message" classname="w-full bg-brand-green-dark text-white hover:bg-brand-green-dark/90" />
          </form>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Or reach us directly on</p>
            <div className="flex gap-2">
              {SOCIALS.map(social => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex size-7 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
                >
                  <social.Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {CONTACT_INFO.map(item => (
              <a
                key={item.label}
                href={item.href}
                target={item.label === 'Office' ? '_blank' : undefined}
                rel={item.label === 'Office' ? 'noreferrer' : undefined}
                className="flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-muted"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-mint text-brand-green">
                  <item.icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">{item.label}</p>
                  <p className="truncate text-sm font-medium text-foreground">{item.value}</p>
                </div>
                <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" />
              </a>
            ))}
          </div>
        </Card>
      </div>

      {/* Find us */}
      <div className="mt-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-amber-500 uppercase">— Find us</p>
            <h2 className="mt-2 text-2xl font-bold text-foreground">Onipanu, Lagos · Nigeria</h2>
          </div>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Open in map <ArrowUpRight className="size-3.5" />
          </a>
        </div>

       <div className="relative mt-8 overflow-hidden rounded-2xl border border-border md:mt-5">
 <iframe
  title="Map showing Eventra HQ"
  src={`https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=15&output=embed`}
  className="h-[360px] w-full sm:h-[400px] lg:aspect-21/9 lg:h-auto"
  loading="lazy"
  referrerPolicy="no-referrer-when-downgrade"
/>

  <Card className="absolute bottom-4 left-4 right-4 gap-1 p-4 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-xs">
    <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
      <MapPin className="size-4 text-brand-green" />
      Eventra HQ
    </p>

    <p className="text-xs text-muted-foreground">
      {OFFICE_ADDRESS}
    </p>

    <p className="text-xs text-muted-foreground">
      Weekdays · 9AM – 6PM
    </p>

    <a
      href={MAPS_URL}
      target="_blank"
      rel="noreferrer"
      className="mt-1 text-xs font-medium text-brand-green hover:underline"
    >
      Open now
    </a>
  </Card>
</div>
      </div>
    </div>
  )
}
