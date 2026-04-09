import React from 'react'
import styles from './AboutDialog.module.scss'
import { BaseDialog } from './BaseDialog'
import { useUIStore } from '@renderer/store/uiStore'
import { APP_NAME, APP_VERSION } from '@shared/constants'

export const AboutDialog: React.FC = () => {
  const { aboutDialog, closeAboutDialog } = useUIStore()

  if (!aboutDialog.isOpen) return null

  return (
    <BaseDialog title={`About ${APP_NAME}`} onClose={closeAboutDialog} width={340}>
      <div className={styles.content}>
        <div className={styles.icon} aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <rect x="6" y="3" width="36" height="42" rx="4" fill="var(--sp-accent)" />
            <rect x="12" y="12" width="24" height="3.6" rx="1.8" fill="white" opacity="0.9" />
            <rect x="12" y="19.5" width="24" height="3.6" rx="1.8" fill="white" opacity="0.9" />
            <rect x="12" y="27" width="16" height="3.6" rx="1.8" fill="white" opacity="0.9" />
          </svg>
        </div>
        <h2 className={styles.name}>{APP_NAME}</h2>
        <p className={styles.version}>Version {APP_VERSION}</p>
        <p className={styles.description}>
          A clean, fast, tab-based text editor for Windows.
        </p>
        <div className={styles.buttons}>
          <button className={styles.btnPrimary} onClick={closeAboutDialog}>
            OK
          </button>
        </div>
      </div>
    </BaseDialog>
  )
}
