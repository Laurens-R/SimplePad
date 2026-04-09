import React from 'react'
import styles from './TabBar.module.scss'
import { Tab } from './Tab'
import { useTabsStore } from '@renderer/store/tabsStore'

interface TabBarProps {
  onNewTab: () => void
  onCloseTab: (tabId: string) => void
}

export const TabBar: React.FC<TabBarProps> = ({ onNewTab, onCloseTab }) => {
  const { tabs, activeTabId, setActiveTab } = useTabsStore()

  return (
    <div className={styles.tabBar} role="tablist">
      <div className={styles.tabList}>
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
      <button
        className={styles.newTabBtn}
        onClick={onNewTab}
        title="New tab (Ctrl+N)"
        aria-label="New tab"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <line x1="6" y1="1" x2="6" y2="11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="1" y1="6" x2="11" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
