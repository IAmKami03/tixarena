import { animate, useMotionValue, useTransform, motion } from 'motion/react'
import { useEffect } from 'react'

/**
 * Animates a number counting up from 0 to `value` on mount/whenever value
 * changes — the classic dashboard-stat move (Stripe, Linear, etc.).
 * `format` controls the displayed string per frame — pass the same
 * formatter you'd otherwise use on the raw number (Intl.NumberFormat,
 * a `₦${...}` template, etc.).
 */
export function CountUp({
  value,
  format = n => Math.round(n).toLocaleString(),
  duration = 0.8,
  className,
}: {
  value: number
  format?: (value: number) => string
  duration?: number
  className?: string
}) {
  const motionValue = useMotionValue(0)
  const display = useTransform(motionValue, latest => format(latest))

  useEffect(() => {
    // animate() reads motionValue's current position as the start point —
    // 0 on first run (useMotionValue(0)'s initial value), or wherever it
    // last landed if `value` changes again later (a refetch bumping the
    // count eases from the current number, not a jarring reset to 0).
    const controls = animate(motionValue, value, { duration, ease: 'easeOut' })
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- motionValue is a stable ref-like object, doesn't need to be a dep
  }, [value, duration])

  return <motion.span className={className}>{display}</motion.span>
}
