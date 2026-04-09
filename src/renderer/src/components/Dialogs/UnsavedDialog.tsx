import React from 'react'
import styles from './UnsavedDialog.module.scss'
import { BaseDialog } from './BaseDialog'
import { useUIStore } from '@renderer/store/uiStore'

interface UnsavedDialogProps {
  tabTitle: string
  onSave: () => Promise<void>
  onDiscard: () => void
}

export const UnsavedDialog: React.FC<UnsavedDialogProps> = ({
  tabTitle,
  onSave,
  onDiscard
}) => {
  const { unsavedDialog, closeUnsavedDialog } = useUIStore()

  if (!unsavedDialog.isOpen) return null

  const handleSave = async (): Promise<void> => {
    closeUnsavedDialog()
    await onSave()
  }

  const handleDiscard = (): void => {
    closeUnsavedDialog()
    onDiscard()
  }

  return (
    <BaseDialog title="Save changes?" onClose={closeUnsavedDialog} width={400}>
      <div className={styles.content}>
        <p className={styles.message}>
          Do you want to save changes to <strong>{tabTitle}</strong>?
        </p>
        <p className={styles.hint}>
          If you don&apos;t save, your changes will be lost.
        </p>
        <div className={styles.buttons}>
          <button className={styles.btnSecondary} onClick={closeUnsavedDialog}>
            Cancel
          </button>
          <button className={styles.btnDanger} onClick={handleDiscard}>
            Don&apos;t save
          </button>
          <button className={styles.btnPrimary} onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </BaseDialog>
  )
}
