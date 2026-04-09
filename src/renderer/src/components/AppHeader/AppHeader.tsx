import React, { useEffect, useState } from 'react'
import styles from './AppHeader.module.scss'
import { Tab } from '@renderer/components/TabBar/Tab'
import { useTabsStore } from '@renderer/store/tabsStore'

interface AppHeaderProps {
  onNewTab: () => void
  onCloseTab: (tabId: string) => void
  onCloseRequest: () => void
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onNewTab, onCloseTab, onCloseRequest }) => {
  const { tabs, activeTabId, setActiveTab } = useTabsStore()
  const [isMaximized, setIsMaximized] = useState(false)

  useEffect(() => {
    window.electronAPI.isMaximized().then(setIsMaximized)
    const cleanup = window.electronAPI.onMaximizeChange(setIsMaximized)
    return cleanup
  }, [])

  return (
    <div className={styles.header}>
      {/* App icon — left anchor, non-draggable */}
      <div className={styles.appIcon} aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="1" width="12" height="14" rx="1.5" fill="var(--sp-accent)" />
          <rect x="4" y="4" width="8" height="1.2" rx="0.6" fill="white" opacity="0.9" />
          <rect x="4" y="6.5" width="8" height="1.2" rx="0.6" fill="white" opacity="0.9" />
          <rect x="4" y="9" width="5" height="1.2" rx="0.6" fill="white" opacity="0.9" />
        </svg>
      </div>

      {/* Scrollable tab list */}
      <div className={styles.tabList} role="tablist">
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            tab={tab}
            isActive={tab.id === activeTabId}
            onActivate={() => setActiveTab(tab.id)}
            onClose={() => onCloseTab(tab.id)}
          />
        ))}
      </div>

      {/* New tab button */}
      <button
        className={styles.newTabBtn}
        onClick={onNewTab}
        title="New tab (Ctrl+N)"
        aria-label="New tab"
      >
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
          <line x1="5.5" y1="1" x2="5.5" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="1" y1="5.5" x2="10" y2="5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* Drag region filling remaining space */}
      <div className={styles.dragSpacer} />

      {/* Window controls */}
      <div className={styles.windowControls}>
        <button
          className={styles.controlBtn}
          onClick={() => window.electronAPI.minimizeWindow()}
          title="Minimize"
          aria-label="Minimize"
        >
          <svg width="10" height="1" viewBox="0 0 10 1" fill="none">
            <line x1="0" y1="0.5" x2="10" y2="0.5" stroke="currentColor" strokeWidth="1" />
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
              <rect x="3.5" y="0.5" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1" />
              <path d="M0.5 3.5V9.5H6.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <rect x="0.5" y="0.5" width="9" height="9" rx="0.5" stroke="currentColor" strokeWidth="1" />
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
            <line x1="1" y1="1" x2="9" y2="9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="9" y1="1" x2="1" y2="9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
