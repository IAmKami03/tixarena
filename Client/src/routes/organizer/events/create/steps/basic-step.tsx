import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { ImagePlus, Loader2 } from 'lucide-react'
import ActionBtn from '@/components/ui/action-btn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCategories } from '@/features/events/use-events'
import { useUploadCoverImage } from '@/features/organizer-events/use-organizer-events'
import { useEventDraft } from '@/features/organizer-events/use-event-draft'
import { useWizardEventId, wizardStepPath } from '@/features/organizer-events/wizard-paths'

export default function BasicStep() {
  const { eventId, isNew } = useWizardEventId()
  const navigate = useNavigate()
  const { draft, setDraft } = useEventDraft(eventId)
  const { data: categories } = useCategories()
  const uploadCover = useUploadCoverImage()

  // The only API call anywhere in this step — a file can't live in
  // localStorage, so the image has to be uploaded for real immediately;
  // only the resulting hosted URL goes into the local draft, same as
  // every other field here.
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    uploadCover.mutate(file, {
      onSuccess: ({ data }) => setDraft({ coverImage: data.url }),
      onError: (err: Error) => toast.error(err.message),
    })
  }

  const isValid = draft.title.trim().length >= 3 && draft.categoryId && draft.date && draft.startTime && draft.description.trim().length >= 10

  const handleContinue = () => {
    if (!isValid) return
    navigate(wizardStepPath(isNew, eventId, 'location'))
  }

  return (
    <>
      <p className="text-xs font-semibold tracking-wide text-brand-green uppercase">Step 2 of 6</p>
      <h2 className="mt-1 text-xl font-bold text-foreground">Basics</h2>
      <p className="mt-1 text-sm text-muted-foreground">Give your events name and essentials</p>

      <div className="mt-6 flex flex-col gap-4">
        <div>
          <Label htmlFor="title" className="text-xs tracking-wide text-muted-foreground uppercase">
            Title
          </Label>
          <Input
            id="title"
            placeholder="e.g Muri Oriola Park"
            className="mt-1.5"
            value={draft.title}
            onChange={e => setDraft({ title: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label className="text-xs tracking-wide text-muted-foreground uppercase">Category</Label>
            <Select
              value={draft.categoryId}
              onValueChange={value => {
                const category = categories?.find(c => c._id === value)
                setDraft({ categoryId: value as string, categoryName: category?.name ?? '' })
              }}
            >
              <SelectTrigger className="mt-1.5 w-full">
                {/* Base UI's <Select.Value> renders the raw `value` (the
                    category _id) unless told otherwise — the children-as-
                    function form is what resolves it to the matching
                    category's name instead. */}
                <SelectValue placeholder="Select category">
                  {(value: string) => categories?.find(c => c._id === value)?.name || 'Select category'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories?.map(category => (
                  <SelectItem key={category._id} value={category._id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="date" className="text-xs tracking-wide text-muted-foreground uppercase">
              Date
            </Label>
            <Input id="date" type="date" className="mt-1.5" value={draft.date} onChange={e => setDraft({ date: e.target.value })} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="startTime" className="text-xs tracking-wide text-muted-foreground uppercase">
              Start time
            </Label>
            <Input
              id="startTime"
              type="time"
              className="mt-1.5"
              value={draft.startTime}
              onChange={e => setDraft({ startTime: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="endTime" className="text-xs tracking-wide text-muted-foreground uppercase">
              End time
            </Label>
            <Input id="endTime" type="time" className="mt-1.5" value={draft.endTime} onChange={e => setDraft({ endTime: e.target.value })} />
          </div>
        </div>

        <div>
          <Label htmlFor="description" className="text-xs tracking-wide text-muted-foreground uppercase">
            Description
          </Label>
          <Textarea
            id="description"
            placeholder="Tell attendees what to expect"
            className="mt-1.5"
            rows={3}
            value={draft.description}
            onChange={e => setDraft({ description: e.target.value })}
          />
        </div>

        <div>
          <Label className="text-xs tracking-wide text-muted-foreground uppercase">Cover image</Label>
          <label
            htmlFor="coverImage"
            className="mt-1.5 flex h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border text-sm text-muted-foreground hover:border-brand-green/50"
          >
            {uploadCover.isPending ? (
              <Loader2 className="size-5 animate-spin" />
            ) : draft.coverImage ? (
              <img src={draft.coverImage} alt="Cover" className="h-full w-full rounded-xl object-cover" />
            ) : (
              <>
                <ImagePlus className="size-5" />
                Drag a cover image or click to upload
              </>
            )}
            <input id="coverImage" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <Button type="button" variant="outline" onClick={() => navigate(wizardStepPath(isNew, eventId, 'type'))}>
            ← Back
          </Button>
          <ActionBtn
            text="Continue →"
            onClick={handleContinue}
            disabled={!isValid}
            classname="h-10 px-5 bg-brand-green text-white hover:bg-brand-green/90"
          />
        </div>
      </div>
    </>
  )
}
