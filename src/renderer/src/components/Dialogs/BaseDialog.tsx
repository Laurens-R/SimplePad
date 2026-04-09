import React, { useEffect, useRef } from 'react'
import styles from './BaseDialog.module.scss'

interface BaseDialogProps {
  title: string
  onClose: () => void
  children: React.ReactNode
  width?: number
}

export const BaseDialog: React.FC<BaseDialogProps> = ({
  title,
  onClose,
  children,
  width = 360
}) => {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    // Focus trap: focus first focusable element
    const focusable = dialogRef.current?.querySelector<HTMLElement>(
      'button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    focusable?.focus()
    return (): void => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleOverlayClick = (e: React.MouseEvent): void => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className={styles.overlay} onMouseDown={handleOverlayClick} role="dialog" aria-modal="true" aria-label={title}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        style={{ width }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className={styles.titleBar}>
          <span className={styles.title}>{title}</span>
          <button
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close dialog"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <line x1="1" y1="1" x2="9" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="9" y1="1" x2="1" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  )
}
