import type { MenuAction } from '@shared/types'

export interface MenuItemDef {
  label?: string
  shortcut?: string
  action?: MenuAction
  separator?: true
  checkable?: boolean
  checked?: boolean
  disabled?: boolean
}

export interface MenuDef {
  label: string
  items: MenuItemDef[]
}

export function buildMenus(options: {
  wordWrap: boolean
  showStatusBar: boolean
}): MenuDef[] {
  return [
    {
      label: 'File',
      items: [
        { label: 'New tab', shortcut: 'Ctrl+N', action: 'file:new' },
        { label: 'New window', shortcut: 'Ctrl+Shift+N', action: 'file:new-window' },
        { separator: true },
        { label: 'Open...', shortcut: 'Ctrl+O', action: 'file:open' },
        { separator: true },
        { label: 'Save', shortcut: 'Ctrl+S', action: 'file:save' },
        { label: 'Save as...', shortcut: 'Ctrl+Shift+S', action: 'file:save-as' },
        { separator: true },
        { label: 'Close tab', shortcut: 'Ctrl+W', action: 'file:close-tab' }
      ]
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z', action: 'edit:undo' },
        { label: 'Redo', shortcut: 'Ctrl+Y', action: 'edit:redo' },
        { separator: true },
        { label: 'Cut', shortcut: 'Ctrl+X', action: 'edit:cut' },
        { label: 'Copy', shortcut: 'Ctrl+C', action: 'edit:copy' },
        { label: 'Paste', shortcut: 'Ctrl+V', action: 'edit:paste' },
        { label: 'Delete', action: 'edit:delete' },
        { separator: true },
        { label: 'Find...', shortcut: 'Ctrl+F', action: 'edit:find' },
        { label: 'Find next', shortcut: 'F3', action: 'edit:find-next' },
        { label: 'Find previous', shortcut: 'Shift+F3', action: 'edit:find-previous' },
        { label: 'Replace...', shortcut: 'Ctrl+H', action: 'edit:replace' },
        { label: 'Go to...', shortcut: 'Ctrl+G', action: 'edit:go-to' },
        { separator: true },
        { label: 'Select all', shortcut: 'Ctrl+A', action: 'edit:select-all' },
        { label: 'Time/Date', shortcut: 'F5', action: 'edit:timestamp' }
      ]
    },
    {
      label: 'View',
      items: [
        { label: 'Zoom in', shortcut: 'Ctrl++', action: 'view:zoom-in' },
        { label: 'Zoom out', shortcut: 'Ctrl+−', action: 'view:zoom-out' },
        { label: 'Restore default zoom', shortcut: 'Ctrl+0', action: 'view:zoom-reset' },
        { separator: true },
        {
          label: 'Word wrap',
          action: 'format:word-wrap',
          checkable: true,
          checked: options.wordWrap
        },
        { separator: true },
        { label: 'Font...', action: 'format:font' },
        { separator: true },
        {
          label: 'Status bar',
          action: 'view:status-bar',
          checkable: true,
          checked: options.showStatusBar
        }
      ]
    },
    {
      label: 'Help',
      items: [{ label: 'About SimplePad', action: 'help:about' }]
    }
  ]
}
