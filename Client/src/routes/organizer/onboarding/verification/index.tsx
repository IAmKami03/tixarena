import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { FileCheck2, FileUp, Loader2, ShieldCheck } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { useCurrentUser } from '@/features/auth/use-auth'
import { useSaveOrganizerProfile, useUploadOrganizerDocument } from '@/features/organizer-onboarding/use-organizer-onboarding'

interface DocumentField {
  key: 'cacCertificateUrl' | 'directorIdUrl' | 'proofOfAddressUrl'
  label: string
  hint: string
}

const DOCUMENT_FIELDS: DocumentField[] = [
  { key: 'cacCertificateUrl', label: 'CAC certificate', hint: 'Certificate of incorporation or business registration' },
  { key: 'directorIdUrl', label: "Director's ID", hint: "A director's government-issued ID (NIN, passport, or driver's license)" },
  { key: 'proofOfAddressUrl', label: 'Proof of address', hint: 'A recent utility bill or bank statement, less than 3 months old' },
]

/**
 * Step 3 — verification documents. Genuinely optional right now: nothing
 * server-side blocks approveOrganizer on these being present (only bank
 * details are actually checked there), so "Skip for now" is honest, not
 * just a UX nicety. If that changes, this step's validation needs to
 * change with it, not just the copy.
 */
export default function OnboardingVerification() {
  const navigate = useNavigate()
  const { user } = useCurrentUser()
  const profile = user?.organizerProfile
  const saveProfile = useSaveOrganizerProfile()

  const [documents, setDocuments] = useState({
    cacCertificateUrl: profile?.cacCertificateUrl ?? '',
    directorIdUrl: profile?.directorIdUrl ?? '',
    proofOfAddressUrl: profile?.proofOfAddressUrl ?? '',
  })

  const handleContinue = () => {
    saveProfile.mutate(documents, {
      onSuccess: () => navigate('/organizer/onboarding/review'),
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const handleSkip = () => navigate('/organizer/onboarding/review')

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 3 of 4</p>
      <h1 className="mt-1 text-2xl font-bold text-foreground">Verify your organization</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        These speed up admin review, especially for paid events. You can skip this and add them later from Settings.
      </p>

      <div className="mt-6 flex flex-col gap-3">
        {DOCUMENT_FIELDS.map(field => (
          <DocumentUploadRow
            key={field.key}
            field={field}
            url={documents[field.key]}
            onUploaded={url => setDocuments(prev => ({ ...prev, [field.key]: url }))}
          />
        ))}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-mint p-4 text-sm text-brand-green">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" />
        <p>Documents are only visible to Eventra's admin team during review.</p>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => navigate('/organizer/onboarding/bank')}>
          ← Back
        </Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={handleSkip}>
            Skip for now
          </Button>
          <ActionBtn
            text="Continue →"
            onClick={handleContinue}
            loading={saveProfile.isPending}
            classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
          />
        </div>
      </div>
    </>
  )
}

function DocumentUploadRow({ field, url, onUploaded }: { field: DocumentField; url: string; onUploaded: (url: string) => void }) {
  const uploadDocument = useUploadOrganizerDocument()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    uploadDocument.mutate(file, {
      onSuccess: ({ data }) => onUploaded(data.url),
      onError: (error: Error) => toast.error(error.message),
    })
  }

  const inputId = `document-${field.key}`

  return (
    <label
      htmlFor={inputId}
      className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-4 hover:border-brand-green/50"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        {uploadDocument.isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : url ? (
          <FileCheck2 className="size-4 text-brand-green" />
        ) : (
          <FileUp className="size-4" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{field.label}</p>
        <p className="truncate text-xs text-muted-foreground">{url ? 'Uploaded — tap to replace' : field.hint}</p>
      </div>
      <input id={inputId} type="file" accept="application/pdf,image/jpeg,image/png" className="hidden" onChange={handleFileChange} />
    </label>
  )
}
