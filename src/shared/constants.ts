import type { AppSettings } from './types';

export const APP_NAME = 'SimplePad';
export const APP_VERSION = '1.0.0';
export const UNTITLED_PREFIX = 'Untitled';
export const ZOOM_STEP = 10;
export const ZOOM_MIN = 50;
export const ZOOM_MAX = 500;
export const ZOOM_DEFAULT = 100;

export const FILE_FILTERS = [
  { name: 'Text Files', extensions: ['txt'] },
  { name: 'All Files', extensions: ['*'] }
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  fontFamily: 'Consolas',
  fontSize: 12,
  wordWrap: false,
  showStatusBar: true
};

export const FONT_FAMILIES = [
  'Consolas',
  'Courier New',
  'Lucida Console',
  'Cascadia Code',
  'Segoe UI',
  'Arial',
  'Calibri',
  'Times New Roman'
];

export const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72];
