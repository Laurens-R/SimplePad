import React, { useCallback, useEffect, useRef } from 'react'
import styles from './App.module.scss'
import { AppHeader } from './components/AppHeader/AppHeader'
import { MenuBar } from './components/MenuBar/MenuBar'
import { Editor, EditorHandle } from './components/Editor/Editor'
import { StatusBar } from './components/StatusBar/StatusBar'
import { FindReplace } from './components/FindReplace/FindReplace'
import { GoToDialog } from './components/Dialogs/GoToDialog'
import { UnsavedDialog } from './components/Dialogs/UnsavedDialog'
import { AboutDialog } from './components/Dialogs/AboutDialog'
import { FontDialog } from './components/Dialogs/FontDialog'
import { useTabsStore } from './store/tabsStore'
import { useSettingsStore } from './store/settingsStore'
import { useUIStore } from './store/uiStore'
import { fileService } from './services/fileService'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useTheme } from './hooks/useTheme'
import type { MenuAction } from '@shared/types'
import { ZOOM_DEFAULT, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP } from '@shared/constants'

export default function App(): JSX.Element {
  const {
    tabs,
    activeTabId,
    addTab,
    closeTabById,
    getActiveTab,
    saveTab,
    markTabDirty,
    updateTabZoom
  } = useTabsStore()

  const { theme, wordWrap, showStatusBar, updateSettings } = useSettingsStore()

  const {
    openFind,
    openReplace,
    openGoToDialog,
    openUnsavedDialog,
    unsavedDialog,
    closeUnsavedDialog,
    openAboutDialog,
    openFontDialog
  } = useUIStore()

  const resolvedTheme = useTheme(theme)

  // Map of tabId -> EditorHandle
  const editorRefs = useRef<Map<string, EditorHandle>>(new Map())

  const registerEditorRef = useCallback(
    (tabId: string) =>
      (handle: EditorHandle | null): void => {
        if (handle) {
          editorRefs.current.set(tabId, handle)
        } else {
          editorRefs.current.delete(tabId)
        }
      },
    []
  )

  const getActiveEditorHandle = useCallback((): EditorHandle | null => {
    return editorRefs.current.get(activeTabId) ?? null
  }, [activeTabId])

  // ── File operations ──────────────────────────────────────────────────────────

  const handleSave = useCallback(
    async (tabId: string): Promise<boolean> => {
      const tab = tabs.find((t) => t.id === tabId)
      if (!tab) return false

      const content = editorRefs.current.get(tabId)?.getContent() ?? tab.content

      if (tab.filePath) {
        const success = await fileService.saveFile(tab.filePath, content)
        if (success) markTabDirty(tabId, false)
        return success
      } else {
        const savedPath = await fileService.saveAs(content, tab.title + '.txt')
        if (savedPath) {
          const title = fileService.getFilenameFromPath(savedPath)
          saveTab(tabId, savedPath, title)
          return true
        }
        return false
      }
    },
    [tabs, markTabDirty, saveTab]
  )

  const handleSaveAs = useCallback(
    async (tabId: string): Promise<boolean> => {
      const tab = tabs.find((t) => t.id === tabId)
      if (!tab) return false

      const content = editorRefs.current.get(tabId)?.getContent() ?? tab.content
      const defaultPath = tab.filePath ?? tab.title + '.txt'
      const savedPath = await fileService.saveAs(content, defaultPath)

      if (savedPath) {
        const title = fileService.getFilenameFromPath(savedPath)
        saveTab(tabId, savedPath, title)
        return true
      }
      return false
    },
    [tabs, saveTab]
  )

  const requestCloseTab = useCallback(
    (tabId: string): void => {
      const tab = tabs.find((t) => t.id === tabId)
      if (!tab) return

      if (tab.isDirty) {
        openUnsavedDialog(tabId, 'close-tab')
      } else {
        closeTabById(tabId)
      }
    },
    [tabs, openUnsavedDialog, closeTabById]
  )

  const requestCloseWindow = useCallback((): void => {
    const dirtyTab = tabs.find((t) => t.isDirty)
    if (dirtyTab) {
      openUnsavedDialog(dirtyTab.id, 'close-window')
    } else {
      window.electronAPI.forceCloseWindow()
    }
  }, [tabs, openUnsavedDialog])

  // ── Handle UnsavedDialog callbacks ──────────────────────────────────────────

  const handleUnsavedSave = useCallback(async (): Promise<void> => {
    if (!unsavedDialog.tabId) return
    const saved = await handleSave(unsavedDialog.tabId)

    if (saved) {
      if (unsavedDialog.pendingAction === 'close-tab') {
        closeTabById(unsavedDialog.tabId)
      } else if (unsavedDialog.pendingAction === 'close-window') {
        window.electronAPI.forceCloseWindow()
      }
    }
    closeUnsavedDialog()
  }, [unsavedDialog, handleSave, closeTabById, closeUnsavedDialog])

  const handleUnsavedDiscard = useCallback((): void => {
    if (!unsavedDialog.tabId) return

    if (unsavedDialog.pendingAction === 'close-tab') {
      closeTabById(unsavedDialog.tabId)
    } else if (unsavedDialog.pendingAction === 'close-window') {
      window.electronAPI.forceCloseWindow()
    }
  }, [unsavedDialog, closeTabById])

  // ── Menu action handler ──────────────────────────────────────────────────────

  const handleMenuAction = useCallback(
    async (action: MenuAction): Promise<void> => {
      const activeTab = getActiveTab()
      const editor = getActiveEditorHandle()

      switch (action) {
        case 'file:new':
          addTab()
          break

        case 'file:new-window':
          // Open a second window is beyond current scope; treat as new tab
          addTab()
          break

        case 'file:open': {
          const result = await fileService.openFile()
          if (result) {
            addTab({
              title: result.title,
              content: result.content,
              filePath: result.filePath,
              isDirty: false,
              encoding: result.encoding,
              eol: result.eol
            })
          }
          break
        }

        case 'file:save':
          if (activeTab) await handleSave(activeTab.id)
          break

        case 'file:save-as':
          if (activeTab) await handleSaveAs(activeTab.id)
          break

        case 'file:close-tab':
          if (activeTab) requestCloseTab(activeTab.id)
          break

        case 'edit:undo':
          editor?.execUndo()
          break

        case 'edit:redo':
          editor?.execRedo()
          break

        case 'edit:cut':
          editor?.execCut()
          break

        case 'edit:copy':
          editor?.execCopy()
          break

        case 'edit:paste':
          editor?.execPaste()
          break

        case 'edit:delete':
          editor?.execDelete()
          break

        case 'edit:select-all':
          editor?.selectAll()
          break

        case 'edit:find':
          openFind()
          break

        case 'edit:find-next': {
          const { findReplace } = useUIStore.getState()
          if (findReplace.searchText) {
            editor?.findNext({
              searchText: findReplace.searchText,
              matchCase: findReplace.matchCase,
              wholeWord: findReplace.wholeWord
            })
          } else {
            openFind()
          }
          break
        }

        case 'edit:find-previous': {
          const { findReplace } = useUIStore.getState()
          if (findReplace.searchText) {
            editor?.findPrevious({
              searchText: findReplace.searchText,
              matchCase: findReplace.matchCase,
              wholeWord: findReplace.wholeWord
            })
          } else {
            openFind()
          }
          break
        }

        case 'edit:replace':
          openReplace()
          break

        case 'edit:go-to':
          openGoToDialog()
          break

        case 'edit:timestamp': {
          const now = new Date()
          const stamp = `${now.toLocaleTimeString()} ${now.toLocaleDateString()}`
          editor?.insertText(stamp)
          break
        }

        case 'format:word-wrap':
          updateSettings({ wordWrap: !wordWrap })
          break

        case 'format:font':
          openFontDialog()
          break

        case 'view:zoom-in':
          if (activeTab) {
            const next = Math.min(activeTab.zoomLevel + ZOOM_STEP, ZOOM_MAX)
            updateTabZoom(activeTab.id, next)
          }
          break

        case 'view:zoom-out':
          if (activeTab) {
            const next = Math.max(activeTab.zoomLevel - ZOOM_STEP, ZOOM_MIN)
            updateTabZoom(activeTab.id, next)
          }
          break

        case 'view:zoom-reset':
          if (activeTab) updateTabZoom(activeTab.id, ZOOM_DEFAULT)
          break

        case 'view:status-bar':
          updateSettings({ showStatusBar: !showStatusBar })
          break

        case 'help:about':
          openAboutDialog()
          break
      }
    },
    [
      getActiveTab,
      getActiveEditorHandle,
      addTab,
      handleSave,
      handleSaveAs,
      requestCloseTab,
      openFind,
      openReplace,
      openGoToDialog,
      openAboutDialog,
      openFontDialog,
      updateSettings,
      wordWrap,
      showStatusBar,
      updateTabZoom
    ]
  )

  // ── Keyboard shortcuts ───────────────────────────────────────────────────────

  useKeyboardShortcuts({ onAction: handleMenuAction })

  // ── Close window intercept from system (Alt+F4, taskbar close) ──────────────

  useEffect(() => {
    const cleanup = window.electronAPI.onCloseRequested(requestCloseWindow)
    return cleanup
  }, [requestCloseWindow])

  // ── Focus active editor when tab changes ─────────────────────────────────────

  useEffect(() => {
    // Small defer so the editor has time to mount/show
    const id = setTimeout(() => {
      getActiveEditorHandle()?.focus()
    }, 50)
    return (): void => clearTimeout(id)
  }, [activeTabId, getActiveEditorHandle])

  // ── Unsaved dialog: find the tab being shown ─────────────────────────────────

  const unsavedTab = tabs.find((t) => t.id === unsavedDialog.tabId)

  return (
    <div className={styles.app} data-theme={resolvedTheme}>
      <AppHeader
        onNewTab={() => handleMenuAction('file:new')}
        onCloseTab={requestCloseTab}
        onCloseRequest={requestCloseWindow}
      />
      <MenuBar onAction={handleMenuAction} />

      <div className={styles.workspace}>
        <FindReplace getEditorHandle={getActiveEditorHandle} />

        {tabs.map((tab) => (
          <Editor
            key={tab.id}
            tab={tab}
            isActive={tab.id === activeTabId}
            ref={registerEditorRef(tab.id)}
          />
        ))}
      </div>

      <StatusBar onAction={handleMenuAction} />

      {/* Dialogs */}
      <GoToDialog getEditorHandle={getActiveEditorHandle} />

      {unsavedTab && (
        <UnsavedDialog
          tabTitle={unsavedTab.title}
          onSave={handleUnsavedSave}
          onDiscard={handleUnsavedDiscard}
        />
      )}

      <AboutDialog />
      <FontDialog />
    </div>
  )
}
