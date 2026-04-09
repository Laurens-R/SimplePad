import React, { useState } from 'react'
import styles from './GoToDialog.module.scss'
import { BaseDialog } from './BaseDialog'
import { useUIStore } from '@renderer/store/uiStore'
import { useTabsStore } from '@renderer/store/tabsStore'
import type { EditorHandle } from '@renderer/components/Editor/Editor'

interface GoToDialogProps {
  getEditorHandle: () => EditorHandle | null
}

export const GoToDialog: React.FC<GoToDialogProps> = ({ getEditorHandle }) => {
  const { goToDialog, closeGoToDialog } = useUIStore()
  const activeTab = useTabsStore((s) => s.getActiveTab())
  const [lineInput, setLineInput] = useState('')
  const [error, setError] = useState('')

  if (!goToDialog.isOpen) return null

  const totalLines = (activeTab?.content ?? '').split('\n').length

  const handleGo = (): void => {
    const line = parseInt(lineInput, 10)
    if (isNaN(line) || line < 1 || line > totalLines) {
      setError(`Enter a line number between 1 and ${totalLines}`)
      return
    }
    getEditorHandle()?.goToLine(line)
    closeGoToDialog()
  }

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter') handleGo()
  }

  return (
    <BaseDialog title="Go to line" onClose={closeGoToDialog} width={300}>
      <div className={styles.content}>
        <label className={styles.label} htmlFor="goto-input">
          Line number (1 – {totalLines}):
        </label>
        <input
          id="goto-input"
          className={styles.input}
          type="number"
          min={1}
          max={totalLines}
          value={lineInput}
          onChange={(e) => {
            setLineInput(e.target.value)
            setError('')
          }}
          onKeyDown={handleKeyDown}
          placeholder={`1–${totalLines}`}
        />
        {error && <span className={styles.error}>{error}</span>}
        <div className={styles.buttons}>
          <button className={styles.btnSecondary} onClick={closeGoToDialog}>
            Cancel
          </button>
          <button className={styles.btnPrimary} onClick={handleGo}>
            Go
          </button>
        </div>
      </div>
    </BaseDialog>
  )
}
