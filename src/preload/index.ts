import { contextBridge, ipcRenderer } from 'electron'
import type {
  OpenDialogResult,
  SaveDialogResult,
  SaveFileResult
} from '../shared/types'

const electronAPI = {
  // File operations
  openFile: (): Promise<OpenDialogResult> => ipcRenderer.invoke('file:open'),

  openFilePath: (filePath: string): Promise<OpenDialogResult> =>
    ipcRenderer.invoke('file:open-path', filePath),

  saveFile: (filePath: string, content: string): Promise<SaveFileResult> =>
    ipcRenderer.invoke('file:save', filePath, content),

  saveFileDialog: (defaultPath?: string): Promise<SaveDialogResult> =>
    ipcRenderer.invoke('file:save-dialog', defaultPath),

  // Window controls
  minimizeWindow: (): void => ipcRenderer.send('window:minimize'),

  maximizeWindow: (): void => ipcRenderer.send('window:maximize'),

  forceCloseWindow: (): void => ipcRenderer.send('window:close-force'),

  isMaximized: (): Promise<boolean> => ipcRenderer.invoke('window:is-maximized'),

  onMaximizeChange: (callback: (maximized: boolean) => void): (() => void) => {
    const handler = (_: Electron.IpcRendererEvent, maximized: boolean): void =>
      callback(maximized)
    ipcRenderer.on('window:maximize-change', handler)
    return () => ipcRenderer.removeListener('window:maximize-change', handler)
  },

  onCloseRequested: (callback: () => void): (() => void) => {
    const handler = (): void => callback()
    ipcRenderer.on('app:close-requested', handler)
    return () => ipcRenderer.removeListener('app:close-requested', handler)
  },

  // App info
  getVersion: (): Promise<string> => ipcRenderer.invoke('app:version')
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)
