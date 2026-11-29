import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { OnScreenVolumeOverlay, ScreenVolumeContext } from './components/EInkChrome';
import { AppsMenuActivity } from './activities/AppsMenuActivity';
import { FileTransferActivity } from './activities/FileTransferActivity';
import { HomeActivity } from './activities/HomeActivity';
import { LibraryAndFilesActivity } from './activities/LibraryAndFilesActivity';
import { ReaderActivity } from './activities/ReaderActivity';
import { SettingsActivity } from './activities/SettingsActivity';
import { SleepScreen } from './activities/SleepScreen';
import { CalculatorApp } from './activities/apps/CalculatorApp';
import { Game2048App } from './activities/apps/Game2048App';
import { MinesweeperApp } from './activities/apps/MinesweeperApp';
import { ReadingStatsApp } from './activities/apps/ReadingStatsApp';
import { StandbyApp } from './activities/apps/StandbyApp';
import { SudokuApp } from './activities/apps/SudokuApp';
import { UglyAvatarApp } from './activities/apps/UglyAvatarApp';
import { WoodfishApp } from './activities/apps/WoodfishApp';
import { parseUploadedBook } from './data/books';
import {
  ActivityId,
  BookmarkEntry,
  BookProgress,
  ClippingEntry,
  CrossPointSettings,
  DeepSleepIntervalSec,
  DEVICE_PROFILES,
  DeviceProfileId,
  HighlightEntry,
  LogicalButton,
  MenuBarPosition,
  ORIENTATION_SPECS,
  Orientation,
  ReadingStatsState,
  ShellColor,
  SlideshowImage,
  VIETNAMESE_FONT_OPTIONS,
  VirtualBook,
} from './types';
import { playFeedbackSound } from './utils/sound';
import { downloadGithubSyncPackage } from './utils/exportGithubZip';
import {
  dateKeyFor,
  DEFAULT_SETTINGS,
  loadBookmarks,
  loadBooks,
  loadClippings,
  loadHighlights,
  loadProgressMap,
  loadReadingStats,
  loadSettings,
  loadSlideshowImages,
  resetAllCrossMuxStorage,
  saveBookmarks,
  saveClippings,
  saveCustomSlideshowImages,
  saveHighlights,
  saveProgressMap,
  saveReadingStats,
  saveSettings,
  saveUserBooks,
} from './utils/storage';

export const App: React.FC = () => {
  const [device, setDevice] = useState<DeviceProfileId>('x4');
  const [shell, setShell] = useState<ShellColor>('titanium');
  const [showSafe, setShowSafe] = useState(false);

  const [settings, setSettings] = useState<CrossPointSettings>(() => loadSettings());
  const [books, setBooks] = useState<VirtualBook[]>(() => loadBooks());
  const [slideshowImages, setSlideshowImages] = useState<SlideshowImage[]>(() =>
    loadSlideshowImages()
  );
  const [progressMap, setProgressMap] = useState<Record<string, BookProgress>>(() =>
    loadProgressMap()
  );
  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>(() => loadBookmarks());
  const [clippings, setClippings] = useState<ClippingEntry[]>(() => loadClippings());
  const [highlights, setHighlights] = useState<HighlightEntry[]>(() => loadHighlights());
  const [stats, setStats] = useState<ReadingStatsState>(() => loadReadingStats());

  const [activity, setActivity] = useState<ActivityId>('home');
  const [preSleepActivity, setPreSleepActivity] = useState<ActivityId>('home');
  const [activeBookId, setActiveBookId] = useState<string>('builtin-truyen-kieu');
  const [flashing, setFlashing] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);
  const [lastButtonEvent, setLastButtonEvent] = useState<{ btn: LogicalButton; seq: number } | null>(
    null
  );

  const seqRef = useRef(0);
  const viewportRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLDivElement>(null);
  const quickUploadRef = useRef<HTMLInputElement>(null);
  const folderUploadRef = useRef<HTMLInputElement>(null);

  const profile = DEVICE_PROFILES[device];
  const orientSpec = ORIENTATION_SPECS[settings.orientation];
  const [canvasWidth, canvasHeight] = orientSpec.swap
    ? [profile.panel[1], profile.panel[0]]
    : [profile.panel[0], profile.panel[1]];

  const triggerFlash = useCallback(() => {
    setFlashing(false);
    requestAnimationFrame(() => {
      setFlashing(true);
      window.setTimeout(() => setFlashing(false), 190);
    });
  }, []);

  const lastLayoutRef = useRef<{ w: number; h: number; scale: number }>({ w: 0, h: 0, scale: 0 });

  const syncScale = useCallback(() => {
    const viewport = viewportRef.current;
    const frame = frameRef.current;
    const sizer = sizerRef.current;
    if (!viewport || !frame || !sizer) return;

    const natW = frame.offsetWidth;
    const natH = frame.offsetHeight;
    if (!natW || !natH) return;
    const scale = Math.min(
      (viewport.clientWidth - 44) / natW,
      (viewport.clientHeight - 44) / natH,
      1
    );
    const clamped = Math.round(Math.max(scale, 0.15) * 1000) / 1000;
    const prev = lastLayoutRef.current;
    if (prev.w === natW && prev.h === natH && prev.scale === clamped) return;
    lastLayoutRef.current = { w: natW, h: natH, scale: clamped };
    frame.style.transform = `scale(${clamped})`;
    sizer.style.width = `${Math.round(natW * clamped)}px`;
    sizer.style.height = `${Math.round(natH * clamped)}px`;
  }, []);

  useLayoutEffect(() => {
    syncScale();
    const vp = viewportRef.current;
    if (!vp) return;
    let rafId = 0;
    const scheduleSync = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncScale);
    };
    const ro = new ResizeObserver(scheduleSync);
    ro.observe(vp);
    window.addEventListener('resize', scheduleSync);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', scheduleSync);
    };
  }, [syncScale, device, settings.orientation, canvasWidth, canvasHeight]);

  const updateSettings = useCallback((patch: Partial<CrossPointSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const navigate = useCallback(
    (next: ActivityId) => {
      setActivity(next);
      triggerFlash();
    },
    [triggerFlash]
  );

  const openBook = useCallback(
    (bookId: string) => {
      setActiveBookId(bookId);
      setActivity('reader');
      triggerFlash();
    },
    [triggerFlash]
  );

  const toggleSleep = useCallback(() => {
    setActivity((cur) => {
      if (cur === 'sleep') {
        triggerFlash();
        return preSleepActivity;
      }
      setPreSleepActivity(cur);
      triggerFlash();
      return 'sleep';
    });
  }, [preSleepActivity, triggerFlash]);

  const enterDeepSleepSlideshow = useCallback(() => {
    updateSettings({ sleepScreen: 'slideshow' });
    setActivity((cur) => {
      if (cur !== 'sleep') setPreSleepActivity(cur);
      return 'sleep';
    });
    triggerFlash();
  }, [updateSettings, triggerFlash]);

  const dispatchButton = useCallback(
    (btn: LogicalButton) => {
      playFeedbackSound(
        btn === 'Confirm' ? 'select' : 'tap',
        settings.soundFeedback,
        settings.volumeLevel
      );
      if (btn === 'Power') {
        setVolumeOpen(false);
        toggleSleep();
        return;
      }
      if (activity === 'sleep') {
        toggleSleep();
        return;
      }
      seqRef.current += 1;
      setLastButtonEvent({ btn, seq: seqRef.current });
    },
    [activity, settings.soundFeedback, settings.volumeLevel, toggleSleep]
  );

  const pressFrontHardware = (slotIdx: 0 | 1 | 2 | 3) => {
    const map: LogicalButton[] =
      settings.frontButtonLayout === 'left-right-back-confirm'
        ? ['Left', 'Right', 'Back', 'Confirm']
        : ['Back', 'Confirm', 'Left', 'Right'];
    dispatchButton(map[slotIdx]);
  };

  const pressSideHardware = (raw: 'up' | 'down') => {
    if (settings.sideButtonLayout === 'disabled') return;
    if (settings.sideButtonLayout === 'next-prev') {
      dispatchButton(raw === 'up' ? 'Down' : 'Up');
    } else {
      dispatchButton(raw === 'up' ? 'Up' : 'Down');
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        dispatchButton('Up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        dispatchButton('Down');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        dispatchButton('Left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        dispatchButton('Right');
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dispatchButton('Confirm');
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        dispatchButton('Back');
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        dispatchButton('Power');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatchButton]);

  const handleUpdateProgress = useCallback((next: BookProgress) => {
    setProgressMap((prev) => {
      const updated = { ...prev, [next.bookId]: next };
      saveProgressMap(updated);
      return updated;
    });
  }, []);

  const handleRecordReadingMs = useCallback(
    (book: VirtualBook, ms: number, overallPercent: number, completed: boolean) => {
      setStats((prev) => {
        const key = dateKeyFor();
        const existingBook = prev.books[book.id];
        const next: ReadingStatsState = {
          days: {
            ...prev.days,
            [key]: (prev.days[key] || 0) + ms,
          },
          totalSessions: existingBook ? prev.totalSessions : prev.totalSessions + 1,
          books: {
            ...prev.books,
            [book.id]: {
              bookId: book.id,
              title: book.title,
              author: book.author,
              totalMs: (existingBook?.totalMs || 0) + ms,
              sessions: existingBook ? existingBook.sessions : 1,
              lastProgressPercent: overallPercent,
              completed,
              lastReadAt: Date.now(),
            },
          },
        };
        saveReadingStats(next);
        return next;
      });
    },
    []
  );

  const handleAddBookmark = useCallback((entry: BookmarkEntry) => {
    setBookmarks((prev) => {
      const next = [entry, ...prev];
      saveBookmarks(next);
      return next;
    });
  }, []);

  const handleRemoveBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next = prev.filter((b) => b.id !== id);
      saveBookmarks(next);
      return next;
    });
  }, []);

  const handleAddClipping = useCallback((entry: ClippingEntry) => {
    setClippings((prev) => {
      const next = [entry, ...prev];
      saveClippings(next);
      return next;
    });
  }, []);

  const handleAddHighlight = useCallback((entry: HighlightEntry) => {
    setHighlights((prev) => {
      const next = [entry, ...prev];
      saveHighlights(next);
      return next;
    });
  }, []);

  const handleRemoveHighlight = useCallback((id: string) => {
    setHighlights((prev) => {
      const next = prev.filter((h) => h.id !== id);
      saveHighlights(next);
      return next;
    });
  }, []);

  const handleBookUploaded = useCallback((book: VirtualBook) => {
    setBooks((prev) => {
      const next = [book, ...prev];
      saveUserBooks(next);
      return next;
    });
  }, []);

  const handleDeleteBook = useCallback((bookId: string) => {
    setBooks((prev) => {
      const next = prev.filter((b) => b.id !== bookId);
      saveUserBooks(next);
      return next;
    });
  }, []);

  const handleAddSlideshowImages = useCallback((newImages: SlideshowImage[]) => {
    setSlideshowImages((prev) => {
      const next = [...prev, ...newImages];
      saveCustomSlideshowImages(next);
      return next;
    });
  }, []);

  const handleResetStorage = useCallback(() => {
    resetAllCrossMuxStorage();
    setSettings(DEFAULT_SETTINGS);
    setBooks(loadBooks());
    setSlideshowImages(loadSlideshowImages());
    setProgressMap(loadProgressMap());
    setBookmarks([]);
    setClippings([]);
    setHighlights([]);
    setStats(loadReadingStats());
    setActivity('home');
    triggerFlash();
  }, [triggerFlash]);

  const activeBook = useMemo(
    () => books.find((b) => b.id === activeBookId) || books[0],
    [books, activeBookId]
  );

  const recentBook = useMemo(() => {
    let best: VirtualBook | null = null;
    let bestTime = -1;
    for (const b of books) {
      const t = progressMap[b.id]?.lastReadAt ?? b.addedAt * 0.001;
      if (t > bestTime) {
        bestTime = t;
        best = b;
      }
    }
    return best;
  }, [books, progressMap]);

  const frontLabels =
    settings.frontButtonLayout === 'left-right-back-confirm'
      ? ['Left', 'Right', 'Back', 'OK']
      : ['Back', 'OK', 'Left', 'Right'];

  return (
    <main
      className="prototype-lab"
      data-device={device}
      data-orientation={settings.orientation}
      data-shell={shell}
      data-show-safe={String(showSafe)}
      style={
        {
          '--screen-width': `${canvasWidth}px`,
          '--screen-height': `${canvasHeight}px`,
          '--safe-top': `${orientSpec.safe[0]}px`,
          '--safe-right': `${orientSpec.safe[1]}px`,
          '--safe-bottom': `${orientSpec.safe[2]}px`,
          '--safe-left': `${orientSpec.safe[3]}px`,
        } as React.CSSProperties
      }
    >
      <header className="lab-header">
        <div className="identity">
          <div className="identity-mark" aria-hidden="true">
            MP
          </div>
          <div>
            <p>E-Ink Simulator · Vietnamese &amp; Deep Sleep Edition</p>
            <h1>CrossMux Interactive Simulator</h1>
          </div>
        </div>

        <div className="controls" aria-label="Simulator configuration">
          <div className="control">
            <label htmlFor="device-select">Device</label>
            <select
              id="device-select"
              value={device}
              onChange={(e) => setDevice(e.target.value as DeviceProfileId)}
            >
              <option value="x4">Xteink X4 (480×800)</option>
              <option value="x3">Xteink X3 (528×792)</option>
            </select>
          </div>

          <div className="control">
            <label htmlFor="orientation-select">Orientation</label>
            <select
              id="orientation-select"
              value={settings.orientation}
              onChange={(e) => updateSettings({ orientation: e.target.value as Orientation })}
            >
              <option value="portrait">Portrait</option>
              <option value="landscape-cw">Landscape CW</option>
              <option value="portrait-inverted">Portrait inverted</option>
              <option value="landscape-ccw">Landscape CCW</option>
            </select>
          </div>

          <div className="control">
            <label htmlFor="shell-select">Chassis</label>
            <select
              id="shell-select"
              value={shell}
              onChange={(e) => setShell(e.target.value as ShellColor)}
            >
              <option value="titanium">Titanium</option>
              <option value="black">Space Black</option>
              <option value="white">Silver White</option>
            </select>
          </div>

          <div className="control">
            <label htmlFor="theme-select">OS Version</label>
            <select
              id="theme-select"
              value={settings.uiTheme}
              onChange={(e) =>
                updateSettings({ uiTheme: e.target.value as CrossPointSettings['uiTheme'] })
              }
            >
              <option value="metalioplus">MetalioPlus V1.0</option>
              <option value="lyra">Lyra</option>
              <option value="inx">INX Grid</option>
              <option value="classic">Classic</option>
            </select>
          </div>

          <div className="control">
            <label htmlFor="menubar-select">Menu Bar</label>
            <select
              id="menubar-select"
              value={settings.menuBarPosition}
              onChange={(e) =>
                updateSettings({ menuBarPosition: e.target.value as MenuBarPosition })
              }
            >
              <option value="bottom">Bottom</option>
              <option value="top">Top</option>
              <option value="left">Left</option>
              <option value="right">Right</option>
            </select>
          </div>

          <div className="control">
            <label htmlFor="sleep-timer-select">Deep Sleep</label>
            <select
              id="sleep-timer-select"
              value={settings.deepSleepIntervalSec}
              onChange={(e) =>
                updateSettings({
                  deepSleepIntervalSec: Number(e.target.value) as DeepSleepIntervalSec,
                })
              }
            >
              <option value={30}>30s / photo</option>
              <option value={60}>60s / photo</option>
              <option value={90}>90s / photo</option>
              <option value={120}>120s / photo</option>
            </select>
          </div>

          <div className="control">
            <label>Appearance</label>
            <button
              type="button"
              className="hdr-btn"
              onClick={() => updateSettings({ screenInverted: !settings.screenInverted })}
            >
              {settings.screenInverted ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>

          <div className="control">
            <label htmlFor="safe-toggle">Overlay</label>
            <label className="safe-toggle">
              <input
                id="safe-toggle"
                type="checkbox"
                checked={showSafe}
                onChange={(e) => setShowSafe(e.target.checked)}
              />
              Safe area
            </label>
          </div>
        </div>
      </header>

      <div className="lab-body">
        <aside className="readout" aria-label="Device specification">
          <h2>Active specification</h2>

          <div className="metric">
            <span className="label">Target Hardware</span>
            <span className="value">{profile.name} · MetalioPlus V1.0</span>
            <span className="note">{profile.product}</span>
          </div>

          <div className="metric">
            <span className="label">Vietnamese Reader Font</span>
            <select
              aria-label="Vietnamese Reader Font"
              value={settings.fontFamily}
              onChange={(e) =>
                updateSettings({ fontFamily: e.target.value as CrossPointSettings['fontFamily'] })
              }
              style={{
                width: '100%',
                marginTop: 6,
                padding: '7px 10px',
                borderRadius: 9,
                border: '1px solid rgba(255,255,255,0.16)',
                background: 'rgba(255,255,255,0.06)',
                color: '#f4f6fa',
                fontSize: 12,
              }}
            >
              {VIETNAMESE_FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id} style={{ background: '#171a21' }}>
                  {f.label} ({f.category})
                </option>
              ))}
            </select>
          </div>

          <div className="metric">
            <span className="label">Front Buttons (Clickable)</span>
            <div className="button-map">
              {([0, 1, 2, 3] as const).map((idx) => (
                <button key={idx} type="button" onClick={() => pressFrontHardware(idx)}>
                  {frontLabels[idx]}
                </button>
              ))}
            </div>
            <span className="note">
              Canvas: {canvasWidth}×{canvasHeight} · Safe: {orientSpec.safe.join('/')}
            </span>
          </div>

          <div className="metric">
            <span className="label">Keyboard Controls</span>
            <div className="kbd-grid">
              <span className="kbd-key">Arrows</span>
              <span>Navigate / Turn page</span>
              <span className="kbd-key">Enter</span>
              <span>Confirm / Reader Menu</span>
              <span className="kbd-key">Esc / ⌫</span>
              <span>Back</span>
              <span className="kbd-key">P</span>
              <span>Deep Sleep Slideshow</span>
            </div>
          </div>

          <div className="metric">
            <span className="label">Workbench Actions</span>
            <div className="quick-actions">
              <button
                type="button"
                className="action-btn"
                onClick={enterDeepSleepSlideshow}
              >
                <span>Deep Sleep Slideshow ({settings.deepSleepIntervalSec}s)</span>
                <span>ZZZ</span>
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={() => folderUploadRef.current?.click()}
              >
                <span>Select Slideshow Photo Folder</span>
                <span>IMG</span>
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={() => navigate('app:standby')}
              >
                <span>Dual Solar &amp; Lunar Calendar</span>
                <span>ÂL</span>
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={() => quickUploadRef.current?.click()}
              >
                <span>+ Upload EPUB / TXT Book</span>
                <span>SD</span>
              </button>
              <button type="button" className="action-btn" onClick={() => navigate('home')}>
                <span>Go to MetalioPlus Home</span>
                <span>HOME</span>
              </button>
              <button
                type="button"
                className="action-btn"
                disabled={exportingZip}
                onClick={async () => {
                  setExportingZip(true);
                  try {
                    await downloadGithubSyncPackage();
                  } finally {
                    setExportingZip(false);
                  }
                }}
              >
                <span>{exportingZip ? 'Packing GitHub ZIP…' : 'Export GitHub Sync Package (.zip)'}</span>
                <span>ZIP</span>
              </button>
              <button
                type="button"
                className="action-btn danger"
                onClick={handleResetStorage}
              >
                <span>Reset Virtual SD &amp; Settings</span>
                <span>CLR</span>
              </button>
            </div>
            <input
              ref={quickUploadRef}
              type="file"
              accept=".epub,.txt,.md,.xhtml,.html"
              style={{ display: 'none' }}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const parsed = await parseUploadedBook(f);
                handleBookUploaded(parsed);
                openBook(parsed.id);
                e.target.value = '';
              }}
            />
            <input
              ref={folderUploadRef}
              type="file"
              multiple
              accept="image/*"
              webkitdirectory=""
              style={{ display: 'none' }}
              onChange={async (e) => {
                const files = e.target.files;
                if (!files || files.length === 0) return;
                const imageFiles = Array.from(files)
                  .filter((f) => f.type.startsWith('image/'))
                  .slice(0, 24);
                if (imageFiles.length === 0) return;
                const firstRel =
                  (imageFiles[0] as File & { webkitRelativePath?: string }).webkitRelativePath || '';
                const folderName = firstRel.includes('/') ? firstRel.split('/')[0] : 'Custom Folder';
                const loaded: SlideshowImage[] = await Promise.all(
                  imageFiles.map(
                    (file) =>
                      new Promise<SlideshowImage>((resolve) => {
                        const reader = new FileReader();
                        reader.onload = () => {
                          resolve({
                            id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                            folder: folderName,
                            name: file.name,
                            dataUrl: String(reader.result || ''),
                          });
                        };
                        reader.readAsDataURL(file);
                      })
                  )
                );
                handleAddSlideshowImages(loaded.filter((x) => x.dataUrl));
                updateSettings({ slideshowFolder: folderName, sleepScreen: 'slideshow' });
                enterDeepSleepSlideshow();
                e.target.value = '';
              }}
            />
          </div>

          <p className="warning">
            MetalioPlus V1.0 CrossMux edition with 8 Vietnamese fonts, configurable Top/Bottom/Left/Right menu bar, reader highlights &amp; bookmarks, Dual Solar/Lunar Calendar, Minesweeper, and Deep Sleep slideshow.
          </p>
        </aside>

        <section className="stage-viewport" ref={viewportRef} aria-label="Device preview">
          <div className="device-sizer" ref={sizerRef}>
            <div className="device-frame" ref={frameRef}>
              <div
                id="prototype-screen"
                data-theme={settings.uiTheme}
                data-menubar={activity === 'sleep' ? 'none' : settings.menuBarPosition}
                data-inverted={String(settings.screenInverted)}
                className={flashing ? 'eink-flash' : ''}
              >
              <ScreenVolumeContext.Provider
                value={{
                  volumeOpen: activity !== 'sleep' && volumeOpen,
                  toggleVolume: () => setVolumeOpen((v) => !v),
                  closeVolume: () => setVolumeOpen(false),
                }}
              >
                <div
                  className="screen-safe-inner"
                  style={{
                    filter: `brightness(${(0.5 + ((settings.frontLight ?? 80) / 100) * 0.6).toFixed(2)})`,
                  }}
                >
                  {activity !== 'sleep' && (
                    <OnScreenVolumeOverlay
                      settings={settings}
                      onUpdateSettings={updateSettings}
                    />
                  )}
                  {activity === 'sleep' && (
                    <SleepScreen
                      settings={settings}
                      recentBook={recentBook}
                      progress={recentBook ? progressMap[recentBook.id] : undefined}
                      slideshowImages={slideshowImages}
                      onUpdateSettings={updateSettings}
                      onAddSlideshowImages={handleAddSlideshowImages}
                      onWake={toggleSleep}
                    />
                  )}

                  {activity === 'home' && (
                    <HomeActivity
                      settings={settings}
                      books={books}
                      progressMap={progressMap}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onNavigate={navigate}
                      onOpenBook={openBook}
                      onEnterDeepSleep={enterDeepSleepSlideshow}
                    />
                  )}

                  {activity === 'reader' && activeBook && (
                    <ReaderActivity
                      book={activeBook}
                      progress={
                        progressMap[activeBook.id] || {
                          bookId: activeBook.id,
                          chapterIndex: 0,
                          pageInChapter: 0,
                          overallPercent: 1,
                          lastReadAt: Date.now(),
                          completed: false,
                        }
                      }
                      bookmarks={bookmarks}
                      highlights={highlights}
                      settings={settings}
                      canvasWidth={canvasWidth}
                      canvasHeight={canvasHeight}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onUpdateProgress={handleUpdateProgress}
                      onRecordReadingMs={handleRecordReadingMs}
                      onAddBookmark={handleAddBookmark}
                      onRemoveBookmark={handleRemoveBookmark}
                      onAddClipping={handleAddClipping}
                      onAddHighlight={handleAddHighlight}
                      onRemoveHighlight={handleRemoveHighlight}
                      onUpdateSettings={updateSettings}
                      onTriggerFlash={triggerFlash}
                      onExit={() => navigate('home')}
                    />
                  )}

                  {(activity === 'library' || activity === 'files') && (
                    <LibraryAndFilesActivity
                      mode={activity}
                      settings={settings}
                      books={books}
                      progressMap={progressMap}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onUpdateSettings={updateSettings}
                      onOpenBook={openBook}
                      onDeleteBook={handleDeleteBook}
                      onGoTransfer={() => navigate('transfer')}
                      onBack={() => navigate('home')}
                    />
                  )}

                  {activity === 'transfer' && (
                    <FileTransferActivity
                      settings={settings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onBookUploaded={handleBookUploaded}
                      onOpenBook={openBook}
                      onBack={() => navigate('home')}
                    />
                  )}

                  {activity === 'settings' && (
                    <SettingsActivity
                      settings={settings}
                      deviceProfile={profile}
                      canvasWidth={canvasWidth}
                      canvasHeight={canvasHeight}
                      slideshowImages={slideshowImages}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onUpdateSettings={updateSettings}
                      onAddSlideshowImages={handleAddSlideshowImages}
                      onEnterDeepSleep={enterDeepSleepSlideshow}
                      onResetStorage={handleResetStorage}
                      onBack={() => navigate('home')}
                    />
                  )}

                  {activity === 'apps' && (
                    <AppsMenuActivity
                      settings={settings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onNavigate={navigate}
                      onBack={() => navigate('home')}
                    />
                  )}

                  {activity === 'app:reading-stats' && (
                    <ReadingStatsApp
                      settings={settings}
                      stats={stats}
                      clippings={clippings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onBack={() => navigate('apps')}
                    />
                  )}

                  {activity === 'app:standby' && (
                    <StandbyApp
                      settings={settings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onBack={() => navigate('apps')}
                    />
                  )}

                  {activity === 'app:woodfish' && (
                    <WoodfishApp
                      settings={settings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onBack={() => navigate('apps')}
                    />
                  )}

                  {activity === 'app:2048' && (
                    <Game2048App
                      settings={settings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onBack={() => navigate('apps')}
                    />
                  )}

                  {activity === 'app:minesweeper' && (
                    <MinesweeperApp
                      settings={settings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onBack={() => navigate('apps')}
                    />
                  )}

                  {activity === 'app:sudoku' && (
                    <SudokuApp
                      settings={settings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onBack={() => navigate('apps')}
                    />
                  )}

                  {activity === 'app:calculator' && (
                    <CalculatorApp
                      settings={settings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onBack={() => navigate('apps')}
                    />
                  )}

                  {activity === 'app:avatar' && (
                    <UglyAvatarApp
                      settings={settings}
                      lastButtonEvent={lastButtonEvent}
                      onButton={dispatchButton}
                      onBack={() => navigate('apps')}
                    />
                  )}
                </div>
              </ScreenVolumeContext.Provider>
              </div>

              <div className="front-controls" aria-label="Four remappable front controls">
                {([0, 1, 2, 3] as const).map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="front-key"
                    title={frontLabels[idx]}
                    onClick={() => pressFrontHardware(idx)}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              {device === 'x4' ? (
                <>
                  <div className="x4-rocker" aria-label="X4 right-side rocker">
                    <button
                      type="button"
                      className="edge-control"
                      title="Side Up"
                      onClick={() => pressSideHardware('up')}
                    >
                      U
                    </button>
                    <button
                      type="button"
                      className="edge-control"
                      title="Side Down"
                      onClick={() => pressSideHardware('down')}
                    >
                      D
                    </button>
                  </div>
                  <button
                    type="button"
                    className="x4-power edge-control"
                    title="Power / Deep Sleep"
                    onClick={() => dispatchButton('Power')}
                  >
                    P
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="x3-up edge-control"
                    title="Side Up"
                    onClick={() => pressSideHardware('up')}
                  >
                    U
                  </button>
                  <button
                    type="button"
                    className="x3-down edge-control"
                    title="Side Down"
                    onClick={() => pressSideHardware('down')}
                  >
                    D
                  </button>
                  <button
                    type="button"
                    className="x3-power edge-control"
                    title="Power / Deep Sleep"
                    onClick={() => dispatchButton('Power')}
                  >
                    P
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default App;
