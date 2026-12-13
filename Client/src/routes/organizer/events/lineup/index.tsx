import { useRef, useState } from 'react'
import { useParams } from 'react-router'
import { toast } from 'react-toastify'
import { ArrowDown, ArrowUp, Camera, GripVertical, Loader2, Plus, X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import ActionBtn from '@/components/ui/action-btn'
import { useEventDashboard, useUpdateLineup, useUploadLineupPhoto } from '@/features/organizer-events/use-organizer-events'

interface DraftMember {
  id: string // real _id for existing entries, a temp client id for new ones — either way, just a stable React key
  name: string
  role: string
  imageUrl: string
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?'
}

export default function ManageLineup() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, isError } = useEventDashboard(id)
  const updateLineup = useUpdateLineup(id as string)
  const uploadPhoto = useUploadLineupPhoto()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [members, setMembers] = useState<DraftMember[]>([])
  const [draft, setDraft] = useState({ name: '', role: '', imageUrl: '' })

  // Re-seed the editable list whenever fresh server data arrives (React's
  // "adjust state during render" pattern instead of a syncing effect).
  const [seededFrom, setSeededFrom] = useState<typeof data>(undefined)
  if (data && data !== seededFrom) {
    setSeededFrom(data)
    setMembers(data.event.lineup.map(m => ({ id: m._id, name: m.name, role: m.role, imageUrl: m.imageUrl ?? '' })))
  }

  const handlePhotoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow picking the same file again later
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }

    uploadPhoto.mutate(file, {
      onSuccess: ({ data }) => setDraft(d => ({ ...d, imageUrl: data.url })),
      onError: (err: Error) => toast.error(err.message),
    })
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.name.trim() || !draft.role.trim()) return
    setMembers(prev => [
      ...prev,
      { id: `temp-${Date.now()}`, name: draft.name.trim(), role: draft.role.trim(), imageUrl: draft.imageUrl.trim() },
    ])
    setDraft({ name: '', role: '', imageUrl: '' })
  }

  const handleRemove = (id: string) => setMembers(prev => prev.filter(m => m.id !== id))

  const handleMove = (index: number, direction: -1 | 1) => {
    setMembers(prev => {
      const next = [...prev]
      const target = index + direction
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const handleSave = () => {
    updateLineup.mutate(
      members.map(m => ({ _id: m.id, name: m.name, role: m.role, imageUrl: m.imageUrl || undefined })),
      {
        onSuccess: () => toast.success('Lineup saved'),
        onError: (err: Error) => toast.error(err.message),
      }
    )
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">Event not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This event doesn&apos;t exist, or isn&apos;t one of yours.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-xs font-medium tracking-wide text-brand-green uppercase">— {data.event.title}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground">Manage lineup</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Artists, speakers, or influencers billed for this event. Shown in this order on the public event page.
      </p>

      <Card className="mt-6 gap-4 p-5">
        <h2 className="font-bold text-foreground">Add someone</h2>
        <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-[auto_1fr_1fr]">
          <div className="flex flex-col gap-1.5 sm:row-span-2">
            <Label>Photo</Label>
            <div className="relative">
              <Avatar className="size-16">
                <AvatarImage src={draft.imageUrl || undefined} alt="" />
                <AvatarFallback className="bg-muted text-muted-foreground">
                  {uploadPhoto.isPending ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                aria-label="Upload photo"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadPhoto.isPending}
                className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-2 border-background bg-foreground text-background"
              >
                <Camera className="size-3" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePhotoPick}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="member-name">Name</Label>
            <Input id="member-name" value={draft.name} onChange={e => setDraft(d => ({ ...d, name: e.target.value }))} placeholder="e.g DJ Spinall" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="member-role">Role</Label>
            <Input id="member-role" value={draft.role} onChange={e => setDraft(d => ({ ...d, role: e.target.value }))} placeholder="e.g Headline set" />
          </div>

          <ActionBtn
            type="submit"
            text={<><Plus className="size-4" /> Add to lineup</>}
            classname="sm:col-start-2 sm:col-span-2 w-fit bg-brand-green text-white hover:bg-brand-green/90"
          />
        </form>
      </Card>

      <Card className="mt-6 gap-1 p-5">
        <h2 className="font-bold text-foreground">Current lineup ({members.length})</h2>

        {members.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Nobody added yet — the Line-up section stays hidden on the event page until you add at least one person.
          </p>
        ) : (
          <div className="mt-2 flex flex-col divide-y divide-border">
            {members.map((member, index) => (
              <div key={member.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <GripVertical className="size-4 shrink-0 text-muted-foreground/50" />
                <Avatar className="size-10 shrink-0">
                  <AvatarImage src={member.imageUrl || undefined} alt={member.name} />
                  <AvatarFallback className="bg-muted text-xs text-foreground">{initialsFromName(member.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{member.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{member.role}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0}
                    aria-label="Move up"
                    className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted disabled:opacity-30"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === members.length - 1}
                    aria-label="Move down"
                    className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted disabled:opacity-30"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(member.id)}
                    aria-label={`Remove ${member.name}`}
                    className="flex size-7 items-center justify-center rounded-full text-destructive hover:bg-destructive/10"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ActionBtn
        text="Save lineup"
        loading={updateLineup.isPending}
        onClick={handleSave}
        classname="mt-6 w-full bg-brand-green text-white hover:bg-brand-green/90"
      />
    </div>
  )
}
