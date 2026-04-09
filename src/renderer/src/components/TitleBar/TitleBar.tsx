import React, { useEffect, useState } from 'react'
import styles from './TitleBar.module.scss'
import { APP_NAME } from '@shared/constants'
import { useTabsStore } from '@renderer/store/tabsStore'

interface TitleBarProps {
  onCloseRequest: () => void
}

export const TitleBar: React.FC<TitleBarProps> = ({ onCloseRequest }) => {
  const [isMaximized, setIsMaximized] = useState(false)
  const activeTab = useTabsStore((s) => s.getActiveTab())

  const title = activeTab
    ? `${activeTab.isDirty ? '● ' : ''}${activeTab.title} — ${APP_NAME}`
    : APP_NAME

  useEffect(() => {
    window.electronAPI.isMaximized().then(setIsMaximized)
    const cleanup = window.electronAPI.onMaximizeChange(setIsMaximized)
    return cleanup
  }, [])

  return (
    <div className={styles.titleBar}>
      <div className={styles.appIcon} aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="1" width="12" height="14" rx="1.5" fill="var(--sp-accent)" />
          <rect x="4" y="4" width="8" height="1.2" rx="0.6" fill="white" opacity="0.9" />
          <rect x="4" y="6.5" width="8" height="1.2" rx="0.6" fill="white" opacity="0.9" />
          <rect x="4" y="9" width="5" height="1.2" rx="0.6" fill="white" opacity="0.9" />
        </svg>
      </div>

      <span className={styles.title}>{title}</span>

      <div className={styles.windowControls}>
        <button
          className={styles.controlBtn}
          onClick={() => window.electronAPI.minimizeWindow()}
          title="Minimize"
          aria-label="Minimize"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <line x1="1" y1="5" x2="9" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <button
          className={styles.controlBtn}
          onClick={() => window.electronAPI.maximizeWindow()}
          title={isMaximized ? 'Restore' : 'Maximize'}
          aria-label={isMaximized ? 'Restore' : 'Maximize'}
        >
          {isMaximized ? (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <rect x="3" y="1" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M1 3.5V9h5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <rect x="1" y="1" width="8" height="8" rx="0.5" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          )}
        </button>

        <button
          className={`${styles.controlBtn} ${styles.closeBtn}`}
          onClick={onCloseRequest}
          title="Close"
          aria-label="Close"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <line x1="1" y1="1" x2="9" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="9" y1="1" x2="1" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
