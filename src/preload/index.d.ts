import type { OpenDialogResult, SaveDialogResult, SaveFileResult } from '../shared/types'

declare global {
  interface Window {
    electronAPI: {
      openFile: () => Promise<OpenDialogResult>
      openFilePath: (filePath: string) => Promise<OpenDialogResult>
      saveFile: (filePath: string, content: string) => Promise<SaveFileResult>
      saveFileDialog: (defaultPath?: string) => Promise<SaveDialogResult>
      minimizeWindow: () => void
      maximizeWindow: () => void
      forceCloseWindow: () => void
      isMaximized: () => Promise<boolean>
      onMaximizeChange: (callback: (maximized: boolean) => void) => () => void
      onCloseRequested: (callback: () => void) => () => void
      getVersion: () => Promise<string>
    }
  }
}
