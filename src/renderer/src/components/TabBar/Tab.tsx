import React from 'react'
import styles from './Tab.module.scss'
import type { TabData } from '@shared/types'

interface TabProps {
  tab: TabData
  isActive: boolean
  onActivate: () => void
  onClose: () => void
}

export const Tab: React.FC<TabProps> = ({ tab, isActive, onActivate, onClose }) => {
  const handleClose = (e: React.MouseEvent): void => {
    e.stopPropagation()
    onClose()
  }

  const handleMiddleClick = (e: React.MouseEvent): void => {
    if (e.button === 1) {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <div
      className={`${styles.tab} ${isActive ? styles.active : ''}`}
      onClick={onActivate}
      onMouseDown={handleMiddleClick}
      title={tab.filePath ?? tab.title}
      role="tab"
      aria-selected={isActive}
    >
      <span className={styles.title}>
        {tab.isDirty && <span className={styles.dirtyDot} />}
        {tab.title}
      </span>
      <button
        className={styles.closeBtn}
        onClick={handleClose}
        title="Close tab"
        aria-label={`Close ${tab.title}`}
        tabIndex={-1}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <line x1="1" y1="1" x2="9" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="9" y1="1" x2="1" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
