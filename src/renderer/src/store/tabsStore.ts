import { create } from 'zustand'
import type { TabData, FileEncoding, EOLSequence } from '@shared/types'
import { UNTITLED_PREFIX, ZOOM_DEFAULT } from '@shared/constants'

let untitledCounter = 1

function createTab(partial?: Partial<TabData>): TabData {
  return {
    id: crypto.randomUUID(),
    title: `${UNTITLED_PREFIX} ${untitledCounter++}`,
    content: '',
    filePath: null,
    isDirty: false,
    encoding: 'UTF-8' as FileEncoding,
    eol: 'CRLF' as EOLSequence,
    cursorLine: 1,
    cursorColumn: 1,
    scrollTop: 0,
    selectionStart: 0,
    selectionEnd: 0,
    zoomLevel: ZOOM_DEFAULT,
    ...partial
  }
}

interface TabsState {
  tabs: TabData[]
  activeTabId: string

  addTab: (data?: Partial<TabData>) => string
  closeTabById: (id: string) => void
  setActiveTab: (id: string) => void
  updateTabContent: (id: string, content: string) => void
  updateTabCursor: (id: string, line: number, column: number) => void
  updateTabScroll: (id: string, scrollTop: number) => void
  updateTabSelection: (id: string, start: number, end: number) => void
  markTabDirty: (id: string, isDirty: boolean) => void
  saveTab: (id: string, filePath: string, title: string) => void
  updateTabZoom: (id: string, zoomLevel: number) => void
  getActiveTab: () => TabData | null
}

const initialTab = createTab()

export const useTabsStore = create<TabsState>((set, get) => ({
  tabs: [initialTab],
  activeTabId: initialTab.id,

  addTab: (data) => {
    const tab = createTab(data)
    set((state) => ({
      tabs: [...state.tabs, tab],
      activeTabId: tab.id
    }))
    return tab.id
  },

  closeTabById: (id) => {
    set((state) => {
      const index = state.tabs.findIndex((t) => t.id === id)
      if (index === -1) return state

      const newTabs = state.tabs.filter((t) => t.id !== id)

      // If we closed all tabs, create a new empty one
      if (newTabs.length === 0) {
        const fresh = createTab()
        return { tabs: [fresh], activeTabId: fresh.id }
      }

      // Determine next active tab
      let newActiveId = state.activeTabId
      if (state.activeTabId === id) {
        const nextIndex = Math.min(index, newTabs.length - 1)
        newActiveId = newTabs[nextIndex].id
      }

      return { tabs: newTabs, activeTabId: newActiveId }
    })
  },

  setActiveTab: (id) => set({ activeTabId: id }),

  updateTabContent: (id, content) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, content, isDirty: true } : t))
    })),

  updateTabCursor: (id, line, column) =>
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.id === id ? { ...t, cursorLine: line, cursorColumn: column } : t
      )
    })),

  updateTabScroll: (id, scrollTop) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, scrollTop } : t))
    })),

  updateTabSelection: (id, start, end) =>
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.id === id ? { ...t, selectionStart: start, selectionEnd: end } : t
      )
    })),

  markTabDirty: (id, isDirty) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, isDirty } : t))
    })),

  saveTab: (id, filePath, title) =>
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.id === id ? { ...t, filePath, title, isDirty: false } : t
      )
    })),

  updateTabZoom: (id, zoomLevel) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.id === id ? { ...t, zoomLevel } : t))
    })),

  getActiveTab: () => {
    const { tabs, activeTabId } = get()
    return tabs.find((t) => t.id === activeTabId) ?? null
  }
}))
