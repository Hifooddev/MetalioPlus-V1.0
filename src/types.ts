export type DeviceProfileId = 'x4' | 'x3';

export type Orientation = 'portrait' | 'landscape-cw' | 'portrait-inverted' | 'landscape-ccw';

export type ShellColor = 'black' | 'white' | 'titanium';

export type UiTheme = 'metalioplus' | 'lyra' | 'inx' | 'classic';

export type MenuBarPosition = 'top' | 'bottom' | 'left' | 'right';

export type LibraryViewMode = 'list' | 'title' | 'small' | 'large';

export type HighlightColor = 'amber' | 'cyan' | 'green';

export type FontFamily =
  | 'be-vietnam-pro'
  | 'noto-serif'
  | 'lora'
  | 'merriweather'
  | 'source-serif-4'
  | 'playfair-display'
  | 'lexend'
  | 'jetbrains-mono';

export interface FontOption {
  id: FontFamily;
  label: string;
  cssFamily: string;
  category: 'Vietnamese Sans' | 'Vietnamese Serif' | 'Vietnamese Mono';
}

export const VIETNAMESE_FONT_OPTIONS: FontOption[] = [
  {
    id: 'be-vietnam-pro',
    label: 'Be Vietnam Pro',
    cssFamily: '"Be Vietnam Pro", -apple-system, BlinkMacSystemFont, sans-serif',
    category: 'Vietnamese Sans',
  },
  {
    id: 'lexend',
    label: 'Lexend (Dễ đọc)',
    cssFamily: '"Lexend", "Be Vietnam Pro", sans-serif',
    category: 'Vietnamese Sans',
  },
  {
    id: 'noto-serif',
    label: 'Noto Serif VN',
    cssFamily: '"Noto Serif", Georgia, serif',
    category: 'Vietnamese Serif',
  },
  {
    id: 'lora',
    label: 'Lora VN',
    cssFamily: '"Lora", Georgia, serif',
    category: 'Vietnamese Serif',
  },
  {
    id: 'merriweather',
    label: 'Merriweather VN',
    cssFamily: '"Merriweather", Georgia, serif',
    category: 'Vietnamese Serif',
  },
  {
    id: 'source-serif-4',
    label: 'Source Serif 4 VN',
    cssFamily: '"Source Serif 4", Georgia, serif',
    category: 'Vietnamese Serif',
  },
  {
    id: 'playfair-display',
    label: 'Playfair Display VN',
    cssFamily: '"Playfair Display", Georgia, serif',
    category: 'Vietnamese Serif',
  },
  {
    id: 'jetbrains-mono',
    label: 'JetBrains Mono VN',
    cssFamily: '"JetBrains Mono", ui-monospace, monospace',
    category: 'Vietnamese Mono',
  },
];

export type ParagraphAlignment = 'justified' | 'left' | 'center' | 'right';

export type SleepScreenMode = 'slideshow' | 'cover' | 'dark' | 'light' | 'quick-resume';

export type DeepSleepIntervalSec = 30 | 60 | 90 | 120;

export type FrontButtonLayout = 'back-confirm-left-right' | 'left-right-back-confirm';

export type SideButtonLayout = 'prev-next' | 'next-prev' | 'disabled';

export type LogicalButton = 'Back' | 'Confirm' | 'Left' | 'Right' | 'Up' | 'Down' | 'Power';

export type AppId =
  | 'library'
  | 'transfer'
  | 'reading-stats'
  | 'sudoku'
  | 'gomoku'
  | 'minesweeper'
  | '2048'
  | 'avatar'
  | 'calculator'
  | 'woodfish'
  | 'standby';

export type ActivityId =
  | 'home'
  | 'reader'
  | 'library'
  | 'files'
  | 'apps'
  | 'settings'
  | 'transfer'
  | 'sleep'
  | 'app:reading-stats'
  | 'app:standby'
  | 'app:2048'
  | 'app:minesweeper'
  | 'app:sudoku'
  | 'app:woodfish'
  | 'app:calculator'
  | 'app:avatar';

export interface SlideshowImage {
  id: string;
  folder: string;
  name: string;
  dataUrl: string;
  caption?: string;
}

export interface CrossPointSettings {
  // Display & MetalioPlus V1.0
  uiTheme: UiTheme;
  menuBarPosition: MenuBarPosition;
  orientation: Orientation;
  screenInverted: boolean;
  frontLight: number; // 0..100
  sleepScreen: SleepScreenMode;
  deepSleepIntervalSec: DeepSleepIntervalSec;
  slideshowFolder: string;
  slideshowShowCalendarOverlay: boolean;
  refreshFrequency: 1 | 5 | 10 | 15 | 30;
  showButtonHints: boolean;
  hideBattery: 'never' | 'in-reader' | 'always';
  inxAppsLayout: 'icons' | 'list';
  // Reader
  fontFamily: FontFamily;
  fontPointSize: number; // 11..24
  lineHeightPercent: 110 | 125 | 145 | 160 | 175;
  screenMargin: number; // 8..36
  paragraphAlignment: ParagraphAlignment;
  statusBarClock: 'right' | 'left' | 'hide';
  statusBarProgress: 'book' | 'chapter' | 'hide';
  // Controls
  frontButtonLayout: FrontButtonLayout;
  sideButtonLayout: SideButtonLayout;
  // Library & System
  libraryViewMode: LibraryViewMode;
  showFileExtensions: boolean;
  soundFeedback: 'off' | 'low' | 'medium' | 'high';
  volumeLevel: number; // 0..100
  dailyGoalMinutes: number;
  hiddenApps: AppId[];
  // Wi-Fi
  wifiEnabled: boolean;
  wifiSsid: string;
  wifiSavedSsids: string[];
}

export interface BookChapter {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface VirtualBook {
  id: string;
  path: string;
  title: string;
  author: string;
  format: 'EPUB' | 'TXT' | 'MD';
  coverImage?: string;
  chapters: BookChapter[];
  addedAt: number;
  isBuiltIn?: boolean;
}

export interface BookProgress {
  bookId: string;
  chapterIndex: number;
  pageInChapter: number;
  overallPercent: number;
  lastReadAt: number;
  completed: boolean;
}

export interface BookmarkEntry {
  id: string;
  bookId: string;
  chapterIndex: number;
  chapterTitle: string;
  pageInChapter: number;
  excerpt: string;
  createdAt: number;
}

export interface ClippingEntry {
  id: string;
  bookId: string;
  bookTitle: string;
  chapterTitle: string;
  text: string;
  createdAt: number;
}

export interface HighlightEntry {
  id: string;
  bookId: string;
  chapterIndex: number;
  chapterTitle: string;
  pageInChapter: number;
  paragraphIndex: number;
  text: string;
  color: HighlightColor;
  createdAt: number;
}

export interface ReadingDayRecord {
  dateKey: string; // YYYY-MM-DD
  readingMs: number;
}

export interface BookStatsRecord {
  bookId: string;
  title: string;
  author: string;
  totalMs: number;
  sessions: number;
  lastProgressPercent: number;
  completed: boolean;
  lastReadAt: number;
}

export interface ReadingStatsState {
  days: Record<string, number>; // dateKey -> ms
  books: Record<string, BookStatsRecord>;
  totalSessions: number;
}

export interface DeviceProfileSpec {
  id: DeviceProfileId;
  name: string;
  panel: [number, number];
  product: string;
  sideLabel: string;
}

export const DEVICE_PROFILES: Record<DeviceProfileId, DeviceProfileSpec> = {
  x4: {
    id: 'x4',
    name: 'Xteink X4',
    panel: [800, 480],
    product: '4.3 in · 5.98 mm · ≈75 g',
    sideLabel: 'Right rocker',
  },
  x3: {
    id: 'x3',
    name: 'Xteink X3',
    panel: [792, 528],
    product: '3.7 in · 4.98 mm · ≈58 g',
    sideLabel: 'Left / right edges',
  },
};

export const ORIENTATION_SPECS: Record<
  Orientation,
  { label: string; swap: boolean; safe: [number, number, number, number] }
> = {
  portrait: { label: 'Portrait', swap: true, safe: [9, 3, 3, 3] },
  'landscape-cw': { label: 'Landscape CW', swap: false, safe: [3, 9, 3, 3] },
  'portrait-inverted': { label: 'Portrait inverted', swap: true, safe: [3, 3, 9, 3] },
  'landscape-ccw': { label: 'Landscape CCW', swap: false, safe: [3, 3, 3, 9] },
};
