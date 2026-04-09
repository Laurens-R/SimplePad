import React from 'react'
import styles from './FontDialog.module.scss'
import { BaseDialog } from './BaseDialog'
import { useUIStore } from '@renderer/store/uiStore'
import { useSettingsStore } from '@renderer/store/settingsStore'
import { FONT_FAMILIES, FONT_SIZES } from '@shared/constants'

export const FontDialog: React.FC = () => {
  const { fontDialog, closeFontDialog } = useUIStore()
  const { fontFamily, fontSize, updateSettings } = useSettingsStore()

  if (!fontDialog.isOpen) return null

  const previewStyle = {
    fontFamily,
    fontSize: `${fontSize}px`
  }

  return (
    <BaseDialog title="Font" onClose={closeFontDialog} width={420}>
      <div className={styles.content}>
        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="font-family">Font</label>
            <select
              id="font-family"
              className={styles.select}
              value={fontFamily}
              onChange={(e) => updateSettings({ fontFamily: e.target.value })}
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div className={styles.field} style={{ maxWidth: 100 }}>
            <label className={styles.label} htmlFor="font-size">Size</label>
            <select
              id="font-size"
              className={styles.select}
              value={fontSize}
              onChange={(e) => updateSettings({ fontSize: parseInt(e.target.value, 10) })}
            >
              {FONT_SIZES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.preview}>
          <span className={styles.previewLabel}>Preview</span>
          <div className={styles.previewText} style={previewStyle}>
            The quick brown fox jumps over the lazy dog
          </div>
        </div>

        <div className={styles.buttons}>
          <button className={styles.btnPrimary} onClick={closeFontDialog}>
            OK
          </button>
        </div>
      </div>
    </BaseDialog>
  )
}
