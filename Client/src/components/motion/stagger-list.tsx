import { motion, type Variants } from 'motion/react'

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.05 },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
}

/**
 * Wraps a list so its StaggerItem children fade/slide in one after another
 * instead of all popping in at once — table rows, card grids, notification
 * lists. Renders as a plain <div> by default; pass `as="tbody"` etc. for
 * contexts (like a <table>) where the wrapper element matters.
 */
export function StaggerContainer({
  children,
  className,
  as = 'div',
}: {
  children: React.ReactNode
  className?: string
  as?: 'div' | 'tbody' | 'ul'
}) {
  const MotionTag = motion[as]
  return (
    <MotionTag initial="hidden" animate="visible" variants={containerVariants} className={className}>
      {children}
    </MotionTag>
  )
}

export function StaggerItem({
  children,
  className,
  as = 'div',
}: {
  children: React.ReactNode
  className?: string
  as?: 'div' | 'tr' | 'li'
}) {
  const MotionTag = motion[as]
  return (
    <MotionTag variants={itemVariants} className={className}>
      {children}
    </MotionTag>
  )
}
