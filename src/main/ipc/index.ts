import { registerFileHandlers } from './fileHandlers'
import { registerWindowHandlers } from './windowHandlers'

export function registerAllIpcHandlers(): void {
  registerFileHandlers()
  registerWindowHandlers()
}
