import { ipcMain, BrowserWindow, app } from 'electron'

export function registerWindowHandlers(): void {
  ipcMain.on('window:minimize', () => {
    BrowserWindow.getFocusedWindow()?.minimize()
  })

  ipcMain.on('window:maximize', () => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return
    if (win.isMaximized()) {
      win.unmaximize()
    } else {
      win.maximize()
    }
  })

  ipcMain.on('window:close-force', () => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return
    // Remove the close interceptor and actually close
    win.removeAllListeners('close')
    win.close()
  })

  ipcMain.handle('window:is-maximized', (): boolean => {
    return BrowserWindow.getFocusedWindow()?.isMaximized() ?? false
  })

  ipcMain.handle('app:version', (): string => {
    return app.getVersion()
  })
}
