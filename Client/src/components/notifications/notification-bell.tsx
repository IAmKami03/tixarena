import { useNavigate } from 'react-router'
import { Bell, CheckCheck, Loader2 } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '@/features/notifications/use-notifications'
import type { AppNotification } from '@/features/notifications/api'
import { cn } from '@/lib/utils'

const timeAgoFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function timeAgo(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / (1000 * 60))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return timeAgoFormatter.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours < 24) return timeAgoFormatter.format(-hours, 'hour')
  return timeAgoFormatter.format(-Math.round(hours / 24), 'day')
}

/**
 * One shared bell for all three surfaces (public site, organizer
 * dashboard, admin console) — every header it sits in renders on a light
 * background (only the admin sidebar is dark, not its header), so this
 * needs no per-surface theming. Polls every 60s via useNotifications
 * rather than a websocket — see that hook's doc comment.
 */
export function NotificationBell({ className }: { className?: string }) {
  const navigate = useNavigate()
  const { data, isLoading } = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()

  const notifications = data?.notifications ?? []
  const unreadCount = data?.unreadCount ?? 0

  const handleClick = (notification: AppNotification) => {
    if (!notification.read) markRead.mutate(notification._id)
    if (notification.link) navigate(notification.link)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          'relative flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
          className
        )}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
      >
        <Bell className="size-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-96 max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-semibold text-foreground">Notifications</p>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAllRead.mutate()}
              className="flex items-center gap-1 text-xs font-medium text-brand-green hover:underline"
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </button>
          )}
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">You're all caught up.</p>
          ) : (
            notifications.map(notification => (
              <button
                key={notification._id}
                type="button"
                onClick={() => handleClick(notification)}
                className={cn(
                  'flex w-full items-start gap-2.5 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-muted',
                  !notification.read && 'bg-brand-mint/40'
                )}
              >
                {!notification.read && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-green" />}
                <div className={cn('min-w-0 flex-1', notification.read && 'pl-[14px]')}>
                  <p className="text-sm font-medium text-foreground">{notification.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{notification.message}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground/70">{timeAgo(notification.createdAt)}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
