import { BUILTIN_BOOKS } from '../data/books';
import { BUILTIN_SLIDESHOW_IMAGES } from '../data/slideshowDefaults';
import {
  BookmarkEntry,
  BookProgress,
  ClippingEntry,
  CrossPointSettings,
  HighlightEntry,
  ReadingStatsState,
  SlideshowImage,
  VirtualBook,
} from '../types';

const KEYS = {
  settings: 'crossmux:settings:v2',
  books: 'crossmux:books:v1',
  progress: 'crossmux:progress:v1',
  bookmarks: 'crossmux:bookmarks:v1',
  clippings: 'crossmux:clippings:v1',
  highlights: 'crossmux:highlights:v1',
  stats: 'crossmux:stats:v1',
  woodfish: 'crossmux:woodfish:v1',
  best2048: 'crossmux:2048best:v1',
  slideshowImages: 'crossmux:slideshow:v1',
};

export const DEFAULT_SETTINGS: CrossPointSettings = {
  uiTheme: 'metalioplus',
  menuBarPosition: 'bottom',
  orientation: 'portrait',
  screenInverted: false,
  frontLight: 80,
  sleepScreen: 'slideshow',
  deepSleepIntervalSec: 30,
  slideshowFolder: 'Nature & Zen',
  slideshowShowCalendarOverlay: true,
  refreshFrequency: 5,
  showButtonHints: true,
  hideBattery: 'never',
  inxAppsLayout: 'icons',
  fontFamily: 'be-vietnam-pro',
  fontPointSize: 15,
  lineHeightPercent: 145,
  screenMargin: 22,
  paragraphAlignment: 'justified',
  statusBarClock: 'right',
  statusBarProgress: 'book',
  frontButtonLayout: 'back-confirm-left-right',
  sideButtonLayout: 'prev-next',
  libraryViewMode: 'list',
  showFileExtensions: true,
  soundFeedback: 'medium',
  volumeLevel: 60,
  dailyGoalMinutes: 30,
  hiddenApps: [],
  wifiEnabled: true,
  wifiSsid: 'CrossMux-5G',
  wifiSavedSsids: ['CrossMux-5G'],
};

export function dateKeyFor(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createInitialStats(): ReadingStatsState {
  const days: Record<string, number> = {};
  const now = new Date();
  const patternMinutes = [18, 32, 0, 24, 41, 15, 29, 36, 12, 0, 22, 35, 27, 14];
  for (let i = 0; i < patternMinutes.length; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - (patternMinutes.length - 1 - i));
    if (patternMinutes[i] > 0) {
      days[dateKeyFor(d)] = patternMinutes[i] * 60 * 1000;
    }
  }
  return {
    days,
    totalSessions: 19,
    books: {
      'builtin-truyen-kieu': {
        bookId: 'builtin-truyen-kieu',
        title: 'Truyện Kiều · Văn Học Việt Nam',
        author: 'Nguyễn Du',
        totalMs: 48 * 60 * 1000,
        sessions: 7,
        lastProgressPercent: 35,
        completed: false,
        lastReadAt: Date.now() - 1800_000,
      },
      'builtin-user-guide': {
        bookId: 'builtin-user-guide',
        title: 'CrossMux User Guide',
        author: 'CrossMux Community',
        totalMs: 42 * 60 * 1000,
        sessions: 6,
        lastProgressPercent: 25,
        completed: false,
        lastReadAt: Date.now() - 3600_000,
      },
      'builtin-eink-craft': {
        bookId: 'builtin-eink-craft',
        title: 'The Paper & Pixel Manifesto',
        author: 'Elena Vance',
        totalMs: 95 * 60 * 1000,
        sessions: 9,
        lastProgressPercent: 100,
        completed: true,
        lastReadAt: Date.now() - 86400_000 * 2,
      },
    },
  };
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSettings(): CrossPointSettings {
  const parsed = safeParse<Partial<CrossPointSettings>>(
    localStorage.getItem(KEYS.settings),
    {}
  );
  const rawTheme = parsed.uiTheme as string | undefined;
  const normalizedTheme =
    rawTheme === 'ios27' ? 'metalioplus' : parsed.uiTheme;
  return {
    ...DEFAULT_SETTINGS,
    ...parsed,
    uiTheme: normalizedTheme || DEFAULT_SETTINGS.uiTheme,
  };
}

export function saveSettings(settings: CrossPointSettings): void {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export function loadBooks(): VirtualBook[] {
  const userBooks = safeParse<VirtualBook[]>(localStorage.getItem(KEYS.books), []);
  const byId = new Map<string, VirtualBook>();
  for (const b of BUILTIN_BOOKS) byId.set(b.id, b);
  for (const b of userBooks) byId.set(b.id, b);
  return Array.from(byId.values());
}

export function saveUserBooks(books: VirtualBook[]): void {
  const onlyUser = books.filter((b) => !b.isBuiltIn);
  localStorage.setItem(KEYS.books, JSON.stringify(onlyUser));
}

export function loadSlideshowImages(): SlideshowImage[] {
  const custom = safeParse<SlideshowImage[]>(localStorage.getItem(KEYS.slideshowImages), []);
  return [...BUILTIN_SLIDESHOW_IMAGES, ...custom];
}

export function saveCustomSlideshowImages(images: SlideshowImage[]): void {
  const customOnly = images.filter((img) => !img.id.startsWith('slide-'));
  try {
    localStorage.setItem(KEYS.slideshowImages, JSON.stringify(customOnly));
  } catch {
    // Handle localStorage quota cleanly if user selects a huge folder
  }
}

export function loadProgressMap(): Record<string, BookProgress> {
  const defaults: Record<string, BookProgress> = {
    'builtin-truyen-kieu': {
      bookId: 'builtin-truyen-kieu',
      chapterIndex: 0,
      pageInChapter: 0,
      overallPercent: 35,
      lastReadAt: Date.now() - 1800_000,
      completed: false,
    },
    'builtin-user-guide': {
      bookId: 'builtin-user-guide',
      chapterIndex: 0,
      pageInChapter: 0,
      overallPercent: 25,
      lastReadAt: Date.now() - 3600_000,
      completed: false,
    },
  };
  return {
    ...defaults,
    ...safeParse<Record<string, BookProgress>>(localStorage.getItem(KEYS.progress), {}),
  };
}

export function saveProgressMap(map: Record<string, BookProgress>): void {
  localStorage.setItem(KEYS.progress, JSON.stringify(map));
}

export function loadBookmarks(): BookmarkEntry[] {
  return safeParse<BookmarkEntry[]>(localStorage.getItem(KEYS.bookmarks), []);
}

export function saveBookmarks(list: BookmarkEntry[]): void {
  localStorage.setItem(KEYS.bookmarks, JSON.stringify(list));
}

export function loadClippings(): ClippingEntry[] {
  return safeParse<ClippingEntry[]>(localStorage.getItem(KEYS.clippings), []);
}

export function saveClippings(list: ClippingEntry[]): void {
  localStorage.setItem(KEYS.clippings, JSON.stringify(list));
}

export function loadHighlights(): HighlightEntry[] {
  return safeParse<HighlightEntry[]>(localStorage.getItem(KEYS.highlights), []);
}

export function saveHighlights(list: HighlightEntry[]): void {
  localStorage.setItem(KEYS.highlights, JSON.stringify(list));
}

export function loadReadingStats(): ReadingStatsState {
  const raw = localStorage.getItem(KEYS.stats);
  if (!raw) {
    const initial = createInitialStats();
    localStorage.setItem(KEYS.stats, JSON.stringify(initial));
    return initial;
  }
  return safeParse<ReadingStatsState>(raw, createInitialStats());
}

export function saveReadingStats(stats: ReadingStatsState): void {
  localStorage.setItem(KEYS.stats, JSON.stringify(stats));
}

export function loadWoodfishCount(): number {
  const raw = localStorage.getItem(KEYS.woodfish);
  const val = raw ? parseInt(raw, 10) : 108;
  return Number.isFinite(val) ? val : 108;
}

export function saveWoodfishCount(count: number): void {
  localStorage.setItem(KEYS.woodfish, String(count));
}

export function loadBest2048(): number {
  const raw = localStorage.getItem(KEYS.best2048);
  const val = raw ? parseInt(raw, 10) : 0;
  return Number.isFinite(val) ? val : 0;
}

export function saveBest2048(score: number): void {
  localStorage.setItem(KEYS.best2048, String(score));
}

export function resetAllCrossMuxStorage(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}
