import type { OpenDialogResult } from '@shared/types'

function getFilenameFromPath(filePath: string): string {
  return filePath.split(/[\\/]/).pop() ?? filePath
}

export const fileService = {
  getFilenameFromPath,

  async openFile(): Promise<(OpenDialogResult & { title: string }) | null> {
    const result = await window.electronAPI.openFile()
    if (result.canceled) return null
    return { ...result, title: getFilenameFromPath(result.filePath) }
  },

  async openFilePath(
    filePath: string
  ): Promise<(OpenDialogResult & { title: string }) | null> {
    const result = await window.electronAPI.openFilePath(filePath)
    if (result.canceled) return null
    return { ...result, title: getFilenameFromPath(result.filePath) }
  },

  async saveFile(filePath: string, content: string): Promise<boolean> {
    const result = await window.electronAPI.saveFile(filePath, content)
    return result.success
  },

  async saveAsDialog(defaultPath?: string): Promise<string | null> {
    const result = await window.electronAPI.saveFileDialog(defaultPath)
    if (result.canceled || !result.filePath) return null
    return result.filePath
  },

  async saveAs(content: string, defaultPath?: string): Promise<string | null> {
    const filePath = await this.saveAsDialog(defaultPath)
    if (!filePath) return null
    const success = await this.saveFile(filePath, content)
    return success ? filePath : null
  }
}
