import React, { useEffect, useRef } from 'react'
import styles from './DropdownMenu.module.scss'
import type { MenuItemDef } from './menuDefinitions'
import type { MenuAction } from '@shared/types'

interface DropdownMenuProps {
  items: MenuItemDef[]
  onAction: (action: MenuAction) => void
  onClose: () => void
  anchorRef: React.RefObject<HTMLButtonElement>
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  items,
  onAction,
  onClose,
  anchorRef
}) => {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent): void => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose()
      }
    }
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return (): void => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, anchorRef])

  const handleItemClick = (item: MenuItemDef): void => {
    if (!item.action || item.disabled) return
    onAction(item.action)
    onClose()
  }

  return (
    <div className={styles.dropdown} ref={menuRef} role="menu">
      {items.map((item, i) => {
        if (item.separator) {
          return <div key={i} className={styles.separator} role="separator" />
        }
        return (
          <button
            key={i}
            className={`${styles.item} ${item.disabled ? styles.disabled : ''}`}
            onClick={() => handleItemClick(item)}
            role="menuitem"
            disabled={item.disabled}
          >
            <span className={styles.checkmark}>
              {item.checkable && item.checked && (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <polyline
                    points="1.5,5 4,8 8.5,2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
            <span className={styles.label}>{item.label}</span>
            {item.shortcut && <span className={styles.shortcut}>{item.shortcut}</span>}
          </button>
        )
      })}
    </div>
  )
}
