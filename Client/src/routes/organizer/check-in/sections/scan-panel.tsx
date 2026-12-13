import { useEffect, useRef, useState } from 'react'
import QrScanner from 'qr-scanner'
import QrScannerWorkerPath from 'qr-scanner/qr-scanner-worker.min.js?url'
import { CheckCircle2, Keyboard, Loader2, VideoOff, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCheckInTicket } from '@/features/organizer-checkin/use-organizer-checkin'
import type { CheckInResponse } from '@/features/organizer-checkin/api'

// qr-scanner decodes in a Web Worker for performance — Vite needs the
// worker script's URL told to it explicitly rather than resolving it
// automatically, hence the `?url` import above.
QrScanner.WORKER_PATH = QrScannerWorkerPath

// How long to ignore new scans after a successful one, so the same still-
// in-frame QR code doesn't immediately re-trigger a second check-in call
// before the person's moved their ticket away.
const RESCAN_COOLDOWN_MS = 2500

type CameraStatus = 'starting' | 'ready' | 'unavailable'

/**
 * Live camera QR scanning via the `qr-scanner` package — it only handles
 * decoding, no UI of its own, so the dark viewfinder below is fully custom
 * and just gets fed a <video> element to draw the camera feed into.
 * Manual code entry stays available as a fallback (camera permission
 * denied, no camera, or a handheld barcode-scanner peripheral that just
 * types + Enters into a focused input).
 */
export function ScanPanel({ eventId }: { eventId: string | undefined }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const scannerRef = useRef<QrScanner | null>(null)
  const cooldownRef = useRef(false)

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('starting')
  const [manualEntryOpen, setManualEntryOpen] = useState(false)
  const [code, setCode] = useState('')
  const [result, setResult] = useState<CheckInResponse | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const checkIn = useCheckInTicket(eventId)

  const submit = (rawCode: string) => {
    const trimmed = rawCode.trim()
    if (!eventId || !trimmed || cooldownRef.current) return

    cooldownRef.current = true
    checkIn.mutate(trimmed, {
      onSuccess: ({ data }) => {
        setResult(data)
        setCode('')
        inputRef.current?.focus()
      },
      onSettled: () => {
        setTimeout(() => {
          cooldownRef.current = false
        }, RESCAN_COOLDOWN_MS)
      },
    })
  }

  // The camera-init effect below only runs once (starting/stopping a
  // camera stream on every eventId change would be jarring) — so its
  // decode callback reaches through this ref for the latest `submit`
  // instead of closing over the version from mount, otherwise switching
  // events via the selector while the camera's already running would
  // keep checking tickets into whichever event was selected when the
  // camera started.
  const submitRef = useRef(submit)
  useEffect(() => {
    submitRef.current = submit
  })

  useEffect(() => {
    if (!videoRef.current) return

    const scanner = new QrScanner(videoRef.current, scanResult => submitRef.current(scanResult.data), {
      highlightScanRegion: true,
      highlightCodeOutline: true,
      maxScansPerSecond: 5,
    })
    scannerRef.current = scanner

    scanner
      .start()
      .then(() => setCameraStatus('ready'))
      .catch(() => setCameraStatus('unavailable'))

    return () => {
      scanner.stop()
      scanner.destroy()
      scannerRef.current = null
    }
  }, [])

  return (
    <div className="rounded-2xl border border-border p-5">
      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-foreground/95 text-background">
        <video ref={videoRef} className="size-full object-cover" muted playsInline />

        {cameraStatus === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-foreground/95">
            <Loader2 className="size-6 animate-spin text-background/70" />
            <p className="text-sm text-background/70">Starting camera…</p>
          </div>
        )}

        {cameraStatus === 'unavailable' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-foreground/95 px-6 text-center">
            <VideoOff className="size-6 text-background/60" />
            <p className="text-sm text-background/70">
              Couldn't access a camera — check permissions, or use manual entry below.
            </p>
          </div>
        )}
      </div>

      {!manualEntryOpen ? (
        <button
          type="button"
          onClick={() => {
            setManualEntryOpen(true)
            setTimeout(() => inputRef.current?.focus(), 0)
          }}
          className="mt-3 flex w-full items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <Keyboard className="size-3.5" />
          Enter code manually
        </button>
      ) : (
        <div className="mt-3 flex gap-2">
          <Input
            ref={inputRef}
            autoFocus
            value={code}
            onChange={e => setCode(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit(code)}
            placeholder="EVT-XXXXX"
            className="flex-1"
          />
          <Button
            onClick={() => submit(code)}
            disabled={!eventId || !code.trim() || checkIn.isPending}
            className="bg-brand-green text-white hover:bg-brand-green/90"
          >
            {checkIn.isPending ? 'Checking…' : 'Check in'}
          </Button>
        </div>
      )}

      {result && (
        <div
          className={
            result.result === 'valid'
              ? 'mt-4 flex items-start gap-2 rounded-lg bg-brand-mint p-3'
              : 'mt-4 flex items-start gap-2 rounded-lg bg-destructive/10 p-3'
          }
        >
          {result.result === 'valid' ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-green" />
          ) : (
            <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
          )}
          <div className="text-sm">
            <p className={result.result === 'valid' ? 'font-medium text-brand-green' : 'font-medium text-destructive'}>
              {result.result === 'valid' && 'Valid · Admit 1'}
              {result.result === 'already_used' && 'Already checked in'}
              {result.result === 'invalid' && 'Not a valid ticket for this event'}
            </p>
            {result.ticket && (
              <p className={result.result === 'valid' ? 'text-brand-green/80' : 'text-destructive/80'}>
                {result.ticket.attendeeName} · {result.ticket.ticketType?.name ?? 'Free RSVP'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
