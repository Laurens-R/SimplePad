import { useState, useEffect } from 'react'
import type { AppTheme, ResolvedTheme } from '@shared/types'

export function useTheme(theme: AppTheme): ResolvedTheme {
  const [resolved, setResolved] = useState<ResolvedTheme>(() => {
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return theme
  })

  useEffect(() => {
    if (theme !== 'system') {
      setResolved(theme)
      return
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e: MediaQueryListEvent): void => {
      setResolved(e.matches ? 'dark' : 'light')
    }

    setResolved(mq.matches ? 'dark' : 'light')
    mq.addEventListener('change', handler)
    return (): void => mq.removeEventListener('change', handler)
  }, [theme])

  return resolved
}
