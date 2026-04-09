import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef
} from 'react'
import styles from './Editor.module.scss'
import type { TabData, FindParams } from '@shared/types'
import { useTabsStore } from '@renderer/store/tabsStore'
import { useSettingsStore } from '@renderer/store/settingsStore'

export interface EditorHandle {
  focus: () => void
  selectAll: () => void
  insertText: (text: string) => void
  goToLine: (lineNumber: number) => void
  findNext: (params: FindParams) => boolean
  findPrevious: (params: FindParams) => boolean
  replace: (params: FindParams & { replaceText: string }) => boolean
  replaceAll: (params: FindParams & { replaceText: string }) => number
  getContent: () => string
  execUndo: () => void
  execRedo: () => void
  execCut: () => void
  execCopy: () => void
  execPaste: () => void
  execDelete: () => void
}

interface EditorProps {
  tab: TabData
  isActive: boolean
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildSearchRegex(params: FindParams): RegExp | null {
  if (!params.searchText) return null
  const flags = params.matchCase ? 'g' : 'gi'
  let pattern = escapeRegex(params.searchText)
  if (params.wholeWord) pattern = `\\b${pattern}\\b`
  try {
    return new RegExp(pattern, flags)
  } catch {
    return null
  }
}

function getCursorLineCol(text: string, position: number): { line: number; column: number } {
  const before = text.substring(0, position)
  const lines = before.split('\n')
  return {
    line: lines.length,
    column: (lines[lines.length - 1]?.length ?? 0) + 1
  }
}

export const Editor = forwardRef<EditorHandle, EditorProps>(({ tab, isActive }, ref) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { updateTabContent, updateTabCursor, updateTabScroll, updateTabSelection } = useTabsStore()
  const { wordWrap, fontFamily, fontSize } = useSettingsStore()

  const editorFontSize = `${(fontSize * tab.zoomLevel) / 100}px`

  // ── Imperative API ─────────────────────────────────────────────────────────

  useImperativeHandle(ref, () => ({
    focus: () => textareaRef.current?.focus(),
    getContent: () => textareaRef.current?.value ?? tab.content,

    selectAll: () => {
      const ta = textareaRef.current
      if (!ta) return
      ta.focus()
      ta.select()
    },

    insertText: (text) => {
      const ta = textareaRef.current
      if (!ta) return
      const start = ta.selectionStart
      const end = ta.selectionEnd
      const newContent =
        ta.value.substring(0, start) + text + ta.value.substring(end)
      // Use execCommand to preserve native undo stack
      ta.focus()
      document.execCommand('insertText', false, text)
      // Fallback if execCommand fails
      if (ta.value !== newContent) {
        updateTabContent(tab.id, newContent)
      }
    },

    goToLine: (lineNumber) => {
      const ta = textareaRef.current
      if (!ta) return
      const lines = ta.value.split('\n')
      const targetLine = Math.max(1, Math.min(lineNumber, lines.length))
      const pos = lines
        .slice(0, targetLine - 1)
        .reduce((acc, line) => acc + line.length + 1, 0)
      ta.focus()
      ta.setSelectionRange(pos, pos)
      const lineHeight = parseFloat(getComputedStyle(ta).lineHeight)
      ta.scrollTop = Math.max(0, (targetLine - 5) * lineHeight)
    },

    findNext: (params) => {
      const ta = textareaRef.current
      if (!ta) return false
      const regex = buildSearchRegex(params)
      if (!regex) return false

      const content = ta.value
      const startPos = ta.selectionEnd

      regex.lastIndex = startPos
      let match = regex.exec(content)

      if (!match) {
        // Wrap around from start
        regex.lastIndex = 0
        match = regex.exec(content)
      }

      if (match) {
        ta.focus()
        ta.setSelectionRange(match.index, match.index + match[0].length)
        return true
      }
      return false
    },

    findPrevious: (params) => {
      const ta = textareaRef.current
      if (!ta) return false
      const regex = buildSearchRegex(params)
      if (!regex) return false

      const content = ta.value
      const endPos = ta.selectionStart

      // Collect all matches before endPos
      let match: RegExpExecArray | null
      let lastMatch: RegExpExecArray | null = null
      regex.lastIndex = 0

      while ((match = regex.exec(content)) !== null) {
        if (match.index < endPos) {
          lastMatch = match
        } else {
          break
        }
      }

      // If no match before current pos, wrap around to last match in file
      if (!lastMatch) {
        regex.lastIndex = 0
        while ((match = regex.exec(content)) !== null) {
          lastMatch = match
        }
      }

      if (lastMatch) {
        ta.focus()
        ta.setSelectionRange(lastMatch.index, lastMatch.index + lastMatch[0].length)
        return true
      }
      return false
    },

    replace: (params) => {
      const ta = textareaRef.current
      if (!ta) return false
      const regex = buildSearchRegex(params)
      if (!regex) return false

      const content = ta.value
      // Check if current selection matches
      const selStart = ta.selectionStart
      const selEnd = ta.selectionEnd
      const selected = content.substring(selStart, selEnd)

      regex.lastIndex = 0
      const testRegex = buildSearchRegex(params)
      if (testRegex && testRegex.test(selected)) {
        ta.focus()
        document.execCommand('insertText', false, params.replaceText)
        return true
      }

      // Otherwise find next first
      regex.lastIndex = selEnd
      let match = regex.exec(content)
      if (!match) {
        regex.lastIndex = 0
        match = regex.exec(content)
      }
      if (match) {
        ta.setSelectionRange(match.index, match.index + match[0].length)
        ta.focus()
        document.execCommand('insertText', false, params.replaceText)
        return true
      }
      return false
    },

    replaceAll: (params) => {
      const ta = textareaRef.current
      if (!ta) return 0
      const regex = buildSearchRegex(params)
      if (!regex) return 0

      const original = ta.value
      let count = 0
      const replaced = original.replace(regex, () => {
        count++
        return params.replaceText
      })

      if (count > 0) {
        updateTabContent(tab.id, replaced)
      }
      return count
    },

    execUndo: () => {
      textareaRef.current?.focus()
      document.execCommand('undo')
    },

    execRedo: () => {
      textareaRef.current?.focus()
      document.execCommand('redo')
    },

    execCut: () => {
      textareaRef.current?.focus()
      document.execCommand('cut')
    },

    execCopy: () => {
      textareaRef.current?.focus()
      document.execCommand('copy')
    },

    execPaste: () => {
      textareaRef.current?.focus()
      document.execCommand('paste')
    },

    execDelete: () => {
      textareaRef.current?.focus()
      document.execCommand('delete')
    }
  }))

  // ── Event handlers ─────────────────────────────────────────────────────────

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
      updateTabContent(tab.id, e.target.value)
    },
    [tab.id, updateTabContent]
  )

  const handleSelect = useCallback((): void => {
    const ta = textareaRef.current
    if (!ta) return
    const { line, column } = getCursorLineCol(ta.value, ta.selectionStart)
    updateTabCursor(tab.id, line, column)
    updateTabSelection(tab.id, ta.selectionStart, ta.selectionEnd)
  }, [tab.id, updateTabCursor, updateTabSelection])

  const handleKeyUp = handleSelect

  const handleClick = handleSelect

  const handleScroll = useCallback((): void => {
    const ta = textareaRef.current
    if (!ta) return
    updateTabScroll(tab.id, ta.scrollTop)
  }, [tab.id, updateTabScroll])

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div
      className={styles.editorWrapper}
      style={{ display: isActive ? 'flex' : 'none' }}
      aria-hidden={!isActive}
    >
      <textarea
        ref={textareaRef}
        className={styles.textarea}
        value={tab.content}
        onChange={handleChange}
        onSelect={handleSelect}
        onKeyUp={handleKeyUp}
        onClick={handleClick}
        onScroll={handleScroll}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        style={{
          fontFamily,
          fontSize: editorFontSize,
          whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
          overflowX: wordWrap ? 'hidden' : 'auto'
        }}
        aria-label="Text editor"
        aria-multiline="true"
      />
    </div>
  )
})

Editor.displayName = 'Editor'
