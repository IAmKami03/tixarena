import { ChevronDown, Heart, LogOut, Mic2, Ticket } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { SanitizedUser } from '@/features/auth/api'
import { useLogout } from '@/features/auth/use-auth'

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'U'
}

export function ProfileDropdown({ user }: { user: SanitizedUser }) {
  const navigate = useNavigate()
  const logoutMutation = useLogout()

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success('Signed out')
        navigate('/')
      },
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full py-1 pr-1 pl-1 transition-colors hover:bg-muted">
        <Avatar className="size-8">
          <AvatarImage src={user.avatarUrl} alt={user.fullname} />
          <AvatarFallback className="bg-foreground text-xs text-background">{initialsFromName(user.fullname)}</AvatarFallback>
        </Avatar>
        <span className="hidden text-sm font-medium text-foreground sm:inline">{user.fullname.split(' ')[0]}</span>
        <ChevronDown className="mr-1 hidden size-3.5 text-muted-foreground sm:inline" />
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        <DropdownMenuItem render={<Link to="/account" />} className="items-start px-3 py-2.5">
          <Avatar className="size-10">
            <AvatarImage src={user.avatarUrl} alt={user.fullname} />
            <AvatarFallback className="bg-foreground text-sm text-background">{initialsFromName(user.fullname)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{user.fullname}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link to="/tickets" />}>
          <Ticket className="size-4 text-muted-foreground" />
          My tickets
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/saved-events" />}>
          <Heart className="size-4 text-muted-foreground" />
          Saved events
        </DropdownMenuItem>

        {user.role === 'organizer' && (
          <DropdownMenuItem render={<Link to="/organizer" />}>
            <Mic2 className="size-4 text-muted-foreground" />
            Dashboard
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleLogout} className="text-destructive data-[highlighted]:bg-destructive/5">
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
