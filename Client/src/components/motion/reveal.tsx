import { motion } from 'motion/react'

/**
 * Fades + slides a section up into place the first time it scrolls into
 * view — the standard marketing-page reveal. `once: true` means it never
 * re-triggers on scroll-back-up, and `amount: 0.2` starts the animation
 * once 20% of the element is visible rather than waiting for the whole
 * thing to clear the viewport edge (feels more responsive on tall sections).
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
