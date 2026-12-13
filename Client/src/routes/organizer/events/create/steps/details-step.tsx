import { useNavigate } from 'react-router'
import { useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { Camera, Loader2, Plus, X } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useUploadGalleryPhoto, useUploadLineupPhoto } from '@/features/organizer-events/use-organizer-events'
import { useEventDraft, type DraftAct } from '@/features/organizer-events/use-event-draft'
import { useWizardEventId, wizardStepPath } from '@/features/organizer-events/wizard-paths'

const AGE_OPTIONS = ['All Ages', '13+', '16+', '18+', '21+']
const MAX_TAGS = 10

function emptyAct(): DraftAct {
  return { id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: '', role: '', imageUrl: '' }
}

export default function DetailsStep() {
  const { eventId, isNew } = useWizardEventId()
  const navigate = useNavigate()
  const { draft, setDraft } = useEventDraft(eventId)
  const uploadGalleryPhoto = useUploadGalleryPhoto()
  const uploadLineupPhoto = useUploadLineupPhoto()
  const lineupFileInputRef = useRef<HTMLInputElement>(null)
  // State, not a ref: the avatar spinner below reads it during render.
  const [uploadingActId, setUploadingActId] = useState<string | null>(null)

  const acts = draft.lineupOn && draft.acts.length > 0 ? draft.acts : [emptyAct()]

  const handleAddAct = () => setDraft({ acts: [...acts, emptyAct()] })
  const handleActChange = (id: string, patch: Partial<DraftAct>) =>
    setDraft({ acts: acts.map(a => (a.id === id ? { ...a, ...patch } : a)) })
  const handleRemoveAct = (id: string) => setDraft({ acts: acts.filter(a => a.id !== id) })

  const handleLineupPhotoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    const actId = uploadingActId
    e.target.value = ''
    if (!file || !actId) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }
    uploadLineupPhoto.mutate(file, {
      onSuccess: ({ data }) => handleActChange(actId, { imageUrl: data.url }),
      onError: (err: Error) => toast.error(err.message),
    })
  }

  // Only API calls in this step — a photo can't live in localStorage,
  // only the hosted URL can, same reasoning as the cover image upload
  // in Basic.
  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    uploadGalleryPhoto.mutate(file, {
      onSuccess: ({ data }) => setDraft({ gallery: [...draft.gallery, data.url] }),
      onError: (err: Error) => toast.error(err.message),
    })
  }

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const input = e.currentTarget
    if (e.key !== 'Enter' && e.key !== ',') return
    e.preventDefault()
    const value = input.value.trim().replace(/,$/, '')
    if (!value || draft.tags.length >= MAX_TAGS || draft.tags.includes(value)) {
      input.value = ''
      return
    }
    setDraft({ tags: [...draft.tags, value] })
    input.value = ''
  }
  const handleRemoveTag = (tag: string) => setDraft({ tags: draft.tags.filter(t => t !== tag) })

  const handleContinue = () => {
    setDraft({ acts })
    navigate(wizardStepPath(isNew, eventId, 'review'))
  }

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 5 of 6</p>
      <h2 className="mt-1 text-xl font-bold text-foreground">Optional Details</h2>
      <p className="mt-1 text-sm text-muted-foreground">Add only what you need. These sections appear on the event page only when filled.</p>

      <input
        ref={lineupFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleLineupPhotoPick}
      />

      <div className="mt-6 flex flex-col gap-3">
        <div className="rounded-xl border border-border p-4">
          <label className="flex items-center justify-between">
            <span>
              <span className="block text-sm font-medium text-foreground">Line - Up</span>
              <span className="block text-xs text-muted-foreground">Performers or agenda, with role and photo</span>
            </span>
            <Switch checked={draft.lineupOn} onCheckedChange={checked => setDraft({ lineupOn: checked })} />
          </label>

          {draft.lineupOn && (
            <div className="mt-4 flex flex-col gap-3">
              {acts.map(act => (
                <div key={act.id} className="flex items-start gap-2 rounded-lg border border-border p-3">
                  <button
                    type="button"
                    aria-label="Upload photo"
                    onClick={() => {
                      setUploadingActId(act.id)
                      lineupFileInputRef.current?.click()
                    }}
                    disabled={uploadLineupPhoto.isPending}
                    className="shrink-0"
                  >
                    <Avatar className="size-11">
                      <AvatarImage src={act.imageUrl || undefined} alt="" />
                      <AvatarFallback className="bg-muted text-muted-foreground">
                        {uploadLineupPhoto.isPending && uploadingActId === act.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Camera className="size-4" />
                        )}
                      </AvatarFallback>
                    </Avatar>
                  </button>

                  <div className="grid flex-1 grid-cols-2 gap-2">
                    <Input
                      placeholder="Act/session name"
                      value={act.name}
                      onChange={e => handleActChange(act.id, { name: e.target.value })}
                    />
                    <Input
                      placeholder="Role — e.g Headline set"
                      value={act.role}
                      onChange={e => handleActChange(act.id, { role: e.target.value })}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveAct(act.id)}
                    className="mt-2 shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" className="w-fit" onClick={handleAddAct}>
                <Plus className="size-3.5" />
                Add act
              </Button>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border p-4">
          <label className="flex items-center justify-between">
            <span>
              <span className="block text-sm font-medium text-foreground">Gallery</span>
              <span className="block text-xs text-muted-foreground">Extra photos of past edition</span>
            </span>
            <Switch checked={draft.galleryOn} onCheckedChange={checked => setDraft({ galleryOn: checked })} />
          </label>

          {draft.galleryOn && (
            <div className="mt-4">
              {draft.gallery.length > 0 && (
                <div className="mb-3 grid grid-cols-4 gap-2">
                  {draft.gallery.map(url => (
                    <div key={url} className="group relative aspect-square overflow-hidden rounded-lg bg-muted">
                      <img src={url} alt="" className="size-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setDraft({ gallery: draft.gallery.filter(g => g !== url) })}
                        className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white opacity-0 group-hover:opacity-100"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <label
                htmlFor="galleryUpload"
                className="flex h-16 cursor-pointer items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground hover:border-brand-green/50"
              >
                {uploadGalleryPhoto.isPending ? <Loader2 className="size-4 animate-spin" /> : 'Add photos'}
                <input id="galleryUpload" type="file" accept="image/*" className="hidden" onChange={handleGalleryUpload} />
              </label>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border p-4">
          <label className="flex items-center justify-between">
            <span>
              <span className="block text-sm font-medium text-foreground">Age policy</span>
              <span className="block text-xs text-muted-foreground">Minimal Age policy</span>
            </span>
            <Switch checked={draft.ageOn} onCheckedChange={checked => setDraft({ ageOn: checked })} />
          </label>

          {draft.ageOn && (
            <div className="mt-4">
              <p className="text-xs tracking-wide text-muted-foreground uppercase">Minimal</p>
              <Select value={draft.agePolicy} onValueChange={value => setDraft({ agePolicy: value as string })}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AGE_OPTIONS.map(option => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border p-4">
          <span className="block text-sm font-medium text-foreground">Tags</span>
          <span className="block text-xs text-muted-foreground">Vibe or genre keywords — shown as pills on the event page</span>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {draft.tags.map(tag => (
              <span
                key={tag}
                className="flex items-center gap-1 rounded-full bg-brand-mint px-2.5 py-1 text-xs font-medium text-brand-green"
              >
                {tag}
                <button type="button" onClick={() => handleRemoveTag(tag)} aria-label={`Remove ${tag}`}>
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>

          <Input
            placeholder={draft.tags.length >= MAX_TAGS ? 'Up to 10 tags' : 'Type a tag and press Enter — e.g Afrobeats'}
            className="mt-2"
            disabled={draft.tags.length >= MAX_TAGS}
            onKeyDown={handleTagKeyDown}
          />
        </div>

        {draft.type === 'paid' && (
          <div className="rounded-xl border border-border p-4">
            <label className="flex items-center justify-between">
              <span>
                <span className="block text-sm font-medium text-foreground">Refund Policy</span>
                <span className="block text-xs text-muted-foreground">Shown to attendees before they buy</span>
              </span>
              <Switch checked={draft.refundOn} onCheckedChange={checked => setDraft({ refundOn: checked })} />
            </label>

            {draft.refundOn && (
              <div className="mt-4 flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="radio"
                    name="refundType"
                    checked={draft.refundType === 'no-refunds'}
                    onChange={() => setDraft({ refundType: 'no-refunds' })}
                    className="accent-brand-green"
                  />
                  No Refunds
                </label>
                <label className="flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="radio"
                    name="refundType"
                    checked={draft.refundType === 'refund-until-days-before'}
                    onChange={() => setDraft({ refundType: 'refund-until-days-before' })}
                    className="accent-brand-green"
                  />
                  Refunds allowed until 3 days before
                </label>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => navigate(wizardStepPath(isNew, eventId, 'tickets'))}>
          ← Back
        </Button>
        <ActionBtn text="Continue →" onClick={handleContinue} classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90" />
      </div>
    </>
  )
}
