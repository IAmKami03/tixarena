import { Outlet, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Navbar, NAVBAR_HEIGHT_PX } from '@/components/navbar'
import { Footer } from '@/components/footer'

export default function MainLayout() {
  const location = useLocation()

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1" style={{ paddingTop: NAVBAR_HEIGHT_PX }}>
        {/* Keyed by pathname so AnimatePresence treats each route as a
            distinct element to cross-fade between, rather than seeing the
            same <Outlet/> and skipping the transition entirely. Query-string
            changes on the same path (e.g. filters on Explore) intentionally
            don't re-trigger this — only real navigation should. */}
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}
