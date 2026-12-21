import { useEffect, useState } from 'react'

export type ThemeChoice = 'day' | 'night' | 'auto'

const STORAGE_KEY = 'foe-key:theme'

function resolveNight(choice: ThemeChoice): boolean {
  if (choice === 'night') return true
  if (choice === 'day') return false
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

/** Day/Night/Auto theme persisted to localStorage and applied to <html data-theme>. */
export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'night' || stored === 'auto' ? stored : 'day'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = resolveNight(choice) ? 'night' : 'day'
    localStorage.setItem(STORAGE_KEY, choice)
  }, [choice])

  return { choice, setChoice }
}
