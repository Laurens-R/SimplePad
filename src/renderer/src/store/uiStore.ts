import { create } from 'zustand'

export interface FindReplaceState {
  isOpen: boolean
  mode: 'find' | 'replace'
  searchText: string
  replaceText: string
  matchCase: boolean
  wholeWord: boolean
  wrapAround: boolean
}

export interface UnsavedDialogState {
  isOpen: boolean
  tabId: string | null
  pendingAction: 'close-tab' | 'close-window' | 'new-tab' | 'open-file' | null
  pendingData?: unknown
}

interface UIState {
  findReplace: FindReplaceState
  goToDialog: { isOpen: boolean }
  unsavedDialog: UnsavedDialogState
  aboutDialog: { isOpen: boolean }
  fontDialog: { isOpen: boolean }

  // Find/Replace actions
  openFind: () => void
  openReplace: () => void
  closeFindReplace: () => void
  updateFindReplace: (updates: Partial<FindReplaceState>) => void

  // GoTo dialog
  openGoToDialog: () => void
  closeGoToDialog: () => void

  // Unsaved dialog
  openUnsavedDialog: (
    tabId: string,
    pendingAction: UnsavedDialogState['pendingAction'],
    pendingData?: unknown
  ) => void
  closeUnsavedDialog: () => void

  // About dialog
  openAboutDialog: () => void
  closeAboutDialog: () => void

  // Font dialog
  openFontDialog: () => void
  closeFontDialog: () => void
}

export const useUIStore = create<UIState>((set) => ({
  findReplace: {
    isOpen: false,
    mode: 'find',
    searchText: '',
    replaceText: '',
    matchCase: false,
    wholeWord: false,
    wrapAround: true
  },
  goToDialog: { isOpen: false },
  unsavedDialog: { isOpen: false, tabId: null, pendingAction: null },
  aboutDialog: { isOpen: false },
  fontDialog: { isOpen: false },

  openFind: () =>
    set((state) => ({
      findReplace: { ...state.findReplace, isOpen: true, mode: 'find' }
    })),

  openReplace: () =>
    set((state) => ({
      findReplace: { ...state.findReplace, isOpen: true, mode: 'replace' }
    })),

  closeFindReplace: () =>
    set((state) => ({
      findReplace: { ...state.findReplace, isOpen: false }
    })),

  updateFindReplace: (updates) =>
    set((state) => ({
      findReplace: { ...state.findReplace, ...updates }
    })),

  openGoToDialog: () => set({ goToDialog: { isOpen: true } }),
  closeGoToDialog: () => set({ goToDialog: { isOpen: false } }),

  openUnsavedDialog: (tabId, pendingAction, pendingData) =>
    set({ unsavedDialog: { isOpen: true, tabId, pendingAction, pendingData } }),

  closeUnsavedDialog: () =>
    set({ unsavedDialog: { isOpen: false, tabId: null, pendingAction: null } }),

  openAboutDialog: () => set({ aboutDialog: { isOpen: true } }),
  closeAboutDialog: () => set({ aboutDialog: { isOpen: false } }),

  openFontDialog: () => set({ fontDialog: { isOpen: true } }),
  closeFontDialog: () => set({ fontDialog: { isOpen: false } })
}))
