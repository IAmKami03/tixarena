import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { cn } from '@/lib/utils'

function Toggle({ className, ...props }: React.ComponentProps<typeof TogglePrimitive>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(
        'rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors',
        'data-[pressed]:bg-foreground data-[pressed]:text-background',
        className
      )}
      {...props}
    />
  )
}

export { Toggle }
