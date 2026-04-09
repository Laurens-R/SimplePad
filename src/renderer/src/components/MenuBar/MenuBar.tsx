import React, { useCallback, useRef, useState } from 'react'
import styles from './MenuBar.module.scss'
import { DropdownMenu } from './DropdownMenu'
import { buildMenus } from './menuDefinitions'
import type { MenuAction } from '@shared/types'
import { useSettingsStore } from '@renderer/store/settingsStore'

interface MenuBarProps {
  onAction: (action: MenuAction) => void
}

export const MenuBar: React.FC<MenuBarProps> = ({ onAction }) => {
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null)
  const { wordWrap, showStatusBar } = useSettingsStore()
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  const menus = buildMenus({ wordWrap, showStatusBar })

  const handleButtonClick = useCallback(
    (index: number): void => {
      setOpenMenuIndex((prev) => (prev === index ? null : index))
    },
    []
  )

  const handleButtonMouseEnter = useCallback(
    (index: number): void => {
      if (openMenuIndex !== null && openMenuIndex !== index) {
        setOpenMenuIndex(index)
      }
    },
    [openMenuIndex]
  )

  const handleClose = useCallback((): void => {
    setOpenMenuIndex(null)
  }, [])

  const handleAction = useCallback(
    (action: MenuAction): void => {
      onAction(action)
      setOpenMenuIndex(null)
    },
    [onAction]
  )

  return (
    <div className={styles.menuBar} role="menubar">
      {menus.map((menu, i) => (
        <div key={menu.label} className={styles.menuItem}>
          <button
            ref={(el) => {
              buttonRefs.current[i] = el
            }}
            className={`${styles.menuBtn} ${openMenuIndex === i ? styles.active : ''}`}
            onClick={() => handleButtonClick(i)}
            onMouseEnter={() => handleButtonMouseEnter(i)}
            aria-haspopup="menu"
            aria-expanded={openMenuIndex === i}
          >
            {menu.label}
          </button>

          {openMenuIndex === i && (
            <DropdownMenu
              items={menu.items}
              onAction={handleAction}
              onClose={handleClose}
              anchorRef={{ current: buttonRefs.current[i] } as React.RefObject<HTMLButtonElement>}
            />
          )}
        </div>
      ))}
    </div>
  )
}
