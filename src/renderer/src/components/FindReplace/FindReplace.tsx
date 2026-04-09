import React, { useCallback, useEffect, useRef } from 'react'
import styles from './FindReplace.module.scss'
import { useUIStore } from '@renderer/store/uiStore'
import type { EditorHandle } from '@renderer/components/Editor/Editor'

interface FindReplaceProps {
  getEditorHandle: () => EditorHandle | null
}

export const FindReplace: React.FC<FindReplaceProps> = ({ getEditorHandle }) => {
  const { findReplace, closeFindReplace, updateFindReplace, openReplace } = useUIStore()
  const searchInputRef = useRef<HTMLInputElement>(null)
  const replaceInputRef = useRef<HTMLInputElement>(null)

  const { isOpen, mode, searchText, replaceText, matchCase, wholeWord } = findReplace

  useEffect(() => {
    if (isOpen) {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    }
  }, [isOpen])

  const getParams = useCallback(
    () => ({ searchText, matchCase, wholeWord }),
    [searchText, matchCase, wholeWord]
  )

  const handleFindNext = useCallback((): void => {
    getEditorHandle()?.findNext(getParams())
  }, [getEditorHandle, getParams])

  const handleFindPrevious = useCallback((): void => {
    getEditorHandle()?.findPrevious(getParams())
  }, [getEditorHandle, getParams])

  const handleReplace = useCallback((): void => {
    getEditorHandle()?.replace({ ...getParams(), replaceText })
  }, [getEditorHandle, getParams, replaceText])

  const handleReplaceAll = useCallback((): void => {
    getEditorHandle()?.replaceAll({ ...getParams(), replaceText })
  }, [getEditorHandle, getParams, replaceText])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>): void => {
      if (e.key === 'Enter') {
        e.preventDefault()
        if (e.shiftKey) {
          handleFindPrevious()
        } else {
          handleFindNext()
        }
      } else if (e.key === 'Escape') {
        closeFindReplace()
      }
    },
    [handleFindNext, handleFindPrevious, closeFindReplace]
  )

  if (!isOpen) return null

  return (
    <div className={styles.findReplace} role="search" aria-label="Find and replace">
      <div className={styles.row}>
        <div className={styles.inputGroup}>
          <input
            ref={searchInputRef}
            type="text"
            className={styles.input}
            value={searchText}
            onChange={(e) => updateFindReplace({ searchText: e.target.value })}
            onKeyDown={handleKeyDown}
            placeholder="Find"
            aria-label="Find"
          />
          <div className={styles.inputToggles}>
            <button
              className={`${styles.toggleBtn} ${matchCase ? styles.active : ''}`}
              onClick={() => updateFindReplace({ matchCase: !matchCase })}
              title="Match case (Alt+C)"
              aria-pressed={matchCase}
            >
              Aa
            </button>
            <button
              className={`${styles.toggleBtn} ${wholeWord ? styles.active : ''}`}
              onClick={() => updateFindReplace({ wholeWord: !wholeWord })}
              title="Whole word (Alt+W)"
              aria-pressed={wholeWord}
            >
              W
            </button>
          </div>
        </div>

        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={handleFindPrevious} title="Previous (Shift+F3)">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <polyline points="2,6 5,3 8,6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button className={styles.actionBtn} onClick={handleFindNext} title="Next (F3)">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <polyline points="2,4 5,7 8,4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {mode === 'find' && (
            <button className={styles.actionBtn} onClick={() => openReplace()} title="Open replace">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2 4h6M2 8h6M10 2v8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>

        <button className={styles.closeBtn} onClick={closeFindReplace} title="Close (Esc)" aria-label="Close find">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <line x1="1" y1="1" x2="9" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="9" y1="1" x2="1" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {mode === 'replace' && (
        <div className={styles.row}>
          <div className={styles.inputGroup}>
            <input
              ref={replaceInputRef}
              type="text"
              className={styles.input}
              value={replaceText}
              onChange={(e) => updateFindReplace({ replaceText: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Escape') closeFindReplace()
                else if (e.key === 'Enter') handleReplace()
              }}
              placeholder="Replace"
              aria-label="Replace with"
            />
          </div>
          <div className={styles.actions}>
            <button className={styles.textBtn} onClick={handleReplace} title="Replace">
              Replace
            </button>
            <button className={styles.textBtn} onClick={handleReplaceAll} title="Replace all">
              All
            </button>
          </div>
          <div className={styles.closePlaceholder} />
        </div>
      )}
    </div>
  )
}
