import { useEffect, useState } from 'react'
import { ThemeContext, type Theme } from './theme-context'

const STORAGE_KEY = 'eventra-theme'

function getSystemTheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'system'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system'
}

function applyTheme(resolved: 'light' | 'dark') {
  document.documentElement.classList.toggle('dark', resolved === 'dark')
}

/**
 * Wraps the app. Reads/writes `theme` to localStorage so a choice survives
 * a refresh, and tracks the OS preference live when `theme === 'system'`.
 * The `.dark` class this toggles on <html> is what index.css's
 * `@custom-variant dark (&:is(.dark *))` and every dark: utility key off of.
 *
 * index.html has a small inline script that applies the stored theme before
 * React even mounts — without it, the page would flash light before this
 * effect runs on a dark-mode visit.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme)
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(getSystemTheme)
  const resolvedTheme = theme === 'system' ? systemTheme : theme

  // Track the OS preference live (e.g. auto dark mode at sunset). Only
  // affects what's applied while theme === 'system'.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => setSystemTheme(getSystemTheme())
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    applyTheme(resolvedTheme)
  }, [resolvedTheme])

  const setTheme = (next: Theme) => {
    setThemeState(next)
    window.localStorage.setItem(STORAGE_KEY, next)
  }

  return <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>{children}</ThemeContext.Provider>
}
