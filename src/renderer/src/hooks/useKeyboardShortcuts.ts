import { useEffect } from 'react'
import type { MenuAction } from '@shared/types'

interface ShortcutHandlers {
  onAction: (action: MenuAction) => void
}

export function useKeyboardShortcuts({ onAction }: ShortcutHandlers): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      const ctrl = e.ctrlKey || e.metaKey
      const shift = e.shiftKey
      const key = e.key.toLowerCase()

      if (ctrl && !shift && key === 'n') {
        e.preventDefault()
        onAction('file:new')
      } else if (ctrl && shift && key === 'n') {
        e.preventDefault()
        onAction('file:new-window')
      } else if (ctrl && !shift && key === 'o') {
        e.preventDefault()
        onAction('file:open')
      } else if (ctrl && !shift && key === 's') {
        e.preventDefault()
        onAction('file:save')
      } else if (ctrl && shift && key === 's') {
        e.preventDefault()
        onAction('file:save-as')
      } else if (ctrl && !shift && key === 'w') {
        e.preventDefault()
        onAction('file:close-tab')
      } else if (ctrl && !shift && key === 'f') {
        e.preventDefault()
        onAction('edit:find')
      } else if (ctrl && !shift && key === 'h') {
        e.preventDefault()
        onAction('edit:replace')
      } else if (ctrl && !shift && key === 'g') {
        e.preventDefault()
        onAction('edit:go-to')
      } else if (e.key === 'F3' && !shift) {
        e.preventDefault()
        onAction('edit:find-next')
      } else if (e.key === 'F3' && shift) {
        e.preventDefault()
        onAction('edit:find-previous')
      } else if (e.key === 'F5') {
        e.preventDefault()
        onAction('edit:timestamp')
      } else if (ctrl && (key === '+' || key === '=' || e.key === '+')) {
        e.preventDefault()
        onAction('view:zoom-in')
      } else if (ctrl && (key === '-' || e.key === '-')) {
        e.preventDefault()
        onAction('view:zoom-out')
      } else if (ctrl && key === '0') {
        e.preventDefault()
        onAction('view:zoom-reset')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return (): void => window.removeEventListener('keydown', handleKeyDown)
  }, [onAction])
}
