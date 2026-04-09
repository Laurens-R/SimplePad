import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings } from '@shared/types'
import { DEFAULT_SETTINGS } from '@shared/constants'

interface SettingsState extends AppSettings {
  updateSettings: (updates: Partial<AppSettings>) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      updateSettings: (updates) => set((state) => ({ ...state, ...updates }))
    }),
    {
      name: 'simplepad-settings'
    }
  )
)
