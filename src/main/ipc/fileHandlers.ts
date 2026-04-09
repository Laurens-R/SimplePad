import { ipcMain, dialog, BrowserWindow } from 'electron'
import { readFile, writeFile } from 'fs/promises'
import { FILE_FILTERS } from '../../shared/constants'
import type { OpenDialogResult, SaveDialogResult, SaveFileResult } from '../../shared/types'

export function registerFileHandlers(): void {
  ipcMain.handle('file:open', async (): Promise<OpenDialogResult> => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return { canceled: true, content: '', filePath: '', encoding: 'UTF-8', eol: 'CRLF' }

    const result = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      filters: FILE_FILTERS
    })

    if (result.canceled || result.filePaths.length === 0) {
      return { canceled: true, content: '', filePath: '', encoding: 'UTF-8', eol: 'CRLF' }
    }

    const filePath = result.filePaths[0]
    try {
      const buffer = await readFile(filePath)
      const content = buffer.toString('utf-8')
      const eol = content.includes('\r\n') ? 'CRLF' : content.includes('\r') ? 'CR' : 'LF'
      return { content, filePath, encoding: 'UTF-8', eol, canceled: false }
    } catch (error) {
      return {
        canceled: true,
        content: '',
        filePath: '',
        encoding: 'UTF-8',
        eol: 'CRLF',
        error: String(error)
      }
    }
  })

  ipcMain.handle('file:open-path', async (_, filePath: string): Promise<OpenDialogResult> => {
    try {
      const buffer = await readFile(filePath)
      const content = buffer.toString('utf-8')
      const eol = content.includes('\r\n') ? 'CRLF' : content.includes('\r') ? 'CR' : 'LF'
      return { content, filePath, encoding: 'UTF-8', eol, canceled: false }
    } catch (error) {
      return {
        canceled: true,
        content: '',
        filePath: '',
        encoding: 'UTF-8',
        eol: 'CRLF',
        error: String(error)
      }
    }
  })

  ipcMain.handle(
    'file:save',
    async (_, filePath: string, content: string): Promise<SaveFileResult> => {
      try {
        await writeFile(filePath, content, 'utf-8')
        return { success: true }
      } catch (error) {
        return { success: false, error: String(error) }
      }
    }
  )

  ipcMain.handle(
    'file:save-dialog',
    async (_, defaultPath?: string): Promise<SaveDialogResult> => {
      const win = BrowserWindow.getFocusedWindow()
      if (!win) return { filePath: null, canceled: true }

      const result = await dialog.showSaveDialog(win, {
        defaultPath,
        filters: FILE_FILTERS
      })

      return { filePath: result.filePath ?? null, canceled: result.canceled }
    }
  )
}
