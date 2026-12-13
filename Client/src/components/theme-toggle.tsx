import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/components/theme-context'
import { cn } from '@/lib/utils'

/**
 * A simple light/dark switch — not a 3-way light/dark/system picker.
 * Toggling always sets an explicit theme (never back to 'system'), which
 * matches the mental model most people have of this control: "flip it".
 * Someone who wants to follow their OS setting can still get that by never
 * touching the toggle at all (default is 'system' until first click).
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn('relative', className)}
    >
      <Sun className="scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
    </Button>
  )
}
