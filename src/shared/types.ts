export type FileEncoding = 'UTF-8' | 'UTF-16 LE' | 'UTF-16 BE' | 'ANSI';
export type EOLSequence = 'CRLF' | 'LF' | 'CR';
export type AppTheme = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export interface TabData {
  id: string;
  title: string;
  content: string;
  filePath: string | null;
  isDirty: boolean;
  encoding: FileEncoding;
  eol: EOLSequence;
  cursorLine: number;
  cursorColumn: number;
  scrollTop: number;
  selectionStart: number;
  selectionEnd: number;
  zoomLevel: number;
}

export interface AppSettings {
  theme: AppTheme;
  fontFamily: string;
  fontSize: number;
  wordWrap: boolean;
  showStatusBar: boolean;
}

export interface OpenDialogResult {
  content: string;
  filePath: string;
  encoding: FileEncoding;
  eol: EOLSequence;
  canceled: boolean;
  error?: string;
}

export interface SaveDialogResult {
  filePath: string | null;
  canceled: boolean;
}

export interface SaveFileResult {
  success: boolean;
  error?: string;
}

export interface FindParams {
  searchText: string;
  matchCase: boolean;
  wholeWord: boolean;
}

export type MenuAction =
  | 'file:new'
  | 'file:new-window'
  | 'file:open'
  | 'file:save'
  | 'file:save-as'
  | 'file:close-tab'
  | 'edit:undo'
  | 'edit:redo'
  | 'edit:cut'
  | 'edit:copy'
  | 'edit:paste'
  | 'edit:select-all'
  | 'edit:delete'
  | 'edit:find'
  | 'edit:find-next'
  | 'edit:find-previous'
  | 'edit:replace'
  | 'edit:go-to'
  | 'edit:timestamp'
  | 'format:word-wrap'
  | 'format:font'
  | 'view:zoom-in'
  | 'view:zoom-out'
  | 'view:zoom-reset'
  | 'view:status-bar'
  | 'help:about';
