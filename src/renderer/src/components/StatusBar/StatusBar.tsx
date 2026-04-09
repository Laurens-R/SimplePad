import React from 'react'
import styles from './StatusBar.module.scss'
import { useTabsStore } from '@renderer/store/tabsStore'
import { useSettingsStore } from '@renderer/store/settingsStore'
import type { MenuAction } from '@shared/types'

interface StatusBarProps {
  onAction: (action: MenuAction) => void
}

const Pipe: React.FC = () => <span className={styles.pipe}>|</span>

export const StatusBar: React.FC<StatusBarProps> = ({ onAction }) => {
  const activeTab = useTabsStore((s) => s.getActiveTab())
  const { showStatusBar } = useSettingsStore()

  if (!showStatusBar || !activeTab) return null

  const hasSelection = activeTab.selectionStart !== activeTab.selectionEnd
  const selectedCount = activeTab.selectionEnd - activeTab.selectionStart

  const charLabel = hasSelection
    ? `${selectedCount} of ${activeTab.content.length} selected`
    : `${activeTab.content.length} characters`

  const zoom = activeTab.zoomLevel
  const eolLabel = `Windows (${activeTab.eol})`

  return (
    <div className={styles.statusBar} aria-label="Status bar">
      {/* Left side */}
      <div className={styles.left}>
        <span className={styles.item}>
          Ln {activeTab.cursorLine}, Col {activeTab.cursorColumn}
        </span>
        <Pipe />
        <span className={styles.item}>{charLabel}</span>
        <Pipe />
        <span className={styles.item}>Plain text</span>
      </div>

      {/* Right side */}
      <div className={styles.right}>
        <button
          className={styles.itemBtn}
          onClick={() => onAction('view:zoom-reset')}
          title="Reset zoom (Ctrl+0)"
          aria-label="Reset zoom"
        >
          {zoom}%
        </button>
        <Pipe />
        <span className={styles.item} title="Line ending">{eolLabel}</span>
        <Pipe />
        <span className={styles.item} title="Encoding">{activeTab.encoding}</span>
      </div>
    </div>
  )
}

