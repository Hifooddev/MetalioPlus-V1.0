import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../components/EInkChrome';
import {
  AppId,
  CrossPointSettings,
  DeepSleepIntervalSec,
  LogicalButton,
  MenuBarPosition,
  SlideshowImage,
  VIETNAMESE_FONT_OPTIONS,
} from '../types';

interface SettingsActivityProps {
  settings: CrossPointSettings;
  slideshowImages: SlideshowImage[];
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onUpdateSettings: (patch: Partial<CrossPointSettings>) => void;
  onAddSlideshowImages: (images: SlideshowImage[]) => void;
  onEnterDeepSleep: () => void;
  onResetStorage: () => void;
  onBack: () => void;
}

type CategoryId = 'display' | 'deepsleep' | 'reader' | 'controls' | 'system' | 'apps';

const CATEGORIES: Array<{ id: CategoryId; label: string; desc: string }> = [
  { id: 'display', label: 'Display & MetalioPlus', desc: 'MetalioPlus V1.0, Menu Bar pos, dark mode' },
  { id: 'deepsleep', label: 'Deep Sleep Slideshow', desc: 'Folder picker, 30s–120s timer, calendar' },
  { id: 'reader', label: 'Vietnamese Fonts & Text', desc: '8 Vietnamese fonts, size, spacing, margins' },
  { id: 'controls', label: 'Controls', desc: 'Front & side button layout' },
  { id: 'apps', label: 'App Visibility', desc: 'Show or hide apps in launcher' },
  { id: 'system', label: 'System', desc: 'Extensions, audio, daily goal, reset' },
];

const TOGGLEABLE_APPS: Array<{ id: AppId; label: string }> = [
  { id: 'reading-stats', label: 'Reading Stats' },
  { id: 'standby', label: 'Calendar & StandBy' },
  { id: '2048', label: '2048' },
  { id: 'minesweeper', label: 'Minesweeper' },
  { id: 'sudoku', label: 'Sudoku' },
  { id: 'woodfish', label: 'Electronic Woodfish' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'avatar', label: 'Ugly Avatar' },
];

export const SettingsActivity: React.FC<SettingsActivityProps> = ({
  settings,
  slideshowImages,
  lastButtonEvent,
  onButton,
  onUpdateSettings,
  onAddSlideshowImages,
  onEnterDeepSleep,
  onResetStorage,
  onBack,
}) => {
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [selected, setSelected] = useState(0);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const folders = useMemo(() => {
    const s = new Set<string>(['Nature & Zen', 'Architecture', 'Book Covers', 'Custom Folder']);
    slideshowImages.forEach((img) => s.add(img.folder));
    return Array.from(s);
  }, [slideshowImages]);

  const handleFolderPicked = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 24);
    if (imageFiles.length === 0) return;
    const firstRel = (imageFiles[0] as File & { webkitRelativePath?: string }).webkitRelativePath || '';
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
    onAddSlideshowImages(loaded.filter((x) => x.dataUrl));
    onUpdateSettings({ slideshowFolder: folderName, sleepScreen: 'slideshow' });
  };

  const items: Array<{ label: string; sub?: string; value: string; cycle: (dir?: number) => void }> =
    useMemo(() => {
      if (category === 'display') {
        const themes: CrossPointSettings['uiTheme'][] = ['metalioplus', 'lyra', 'inx', 'classic'];
        const barPositions: MenuBarPosition[] = ['bottom', 'top', 'left', 'right'];
        const orients: CrossPointSettings['orientation'][] = [
          'portrait',
          'landscape-cw',
          'portrait-inverted',
          'landscape-ccw',
        ];
        const freqs: CrossPointSettings['refreshFrequency'][] = [1, 5, 10, 15, 30];
        return [
          {
            label: 'OS Theme',
            value: settings.uiTheme === 'metalioplus' ? 'MetalioPlus V1.0' : settings.uiTheme.toUpperCase(),
            cycle: (d = 1) =>
              onUpdateSettings({
                uiTheme: themes[(themes.indexOf(settings.uiTheme) + d + themes.length) % themes.length],
              }),
          },
          {
            label: 'Menu Bar Position',
            sub: 'Place navigation bar Top / Bottom / Left / Right',
            value: settings.menuBarPosition.toUpperCase(),
            cycle: (d = 1) =>
              onUpdateSettings({
                menuBarPosition:
                  barPositions[
                    (barPositions.indexOf(settings.menuBarPosition) + d + barPositions.length) %
                      barPositions.length
                  ],
              }),
          },
          {
            label: 'Orientation',
            value: settings.orientation,
            cycle: (d = 1) =>
              onUpdateSettings({
                orientation:
                  orients[(orients.indexOf(settings.orientation) + d + orients.length) % orients.length],
              }),
          },
          {
            label: 'Dark / Night Mode',
            value: settings.screenInverted ? 'ON' : 'OFF',
            cycle: () => onUpdateSettings({ screenInverted: !settings.screenInverted }),
          },
          {
            label: 'Full Refresh Freq',
            value: `${settings.refreshFrequency} pages`,
            cycle: (d = 1) =>
              onUpdateSettings({
                refreshFrequency:
                  freqs[(freqs.indexOf(settings.refreshFrequency) + d + freqs.length) % freqs.length],
              }),
          },
          {
            label: 'Show Button Hints',
            value: settings.showButtonHints ? 'ON' : 'OFF',
            cycle: () => onUpdateSettings({ showButtonHints: !settings.showButtonHints }),
          },
          {
            label: 'Apps Layout (INX)',
            value: settings.inxAppsLayout,
            cycle: () =>
              onUpdateSettings({
                inxAppsLayout: settings.inxAppsLayout === 'icons' ? 'list' : 'icons',
              }),
          },
        ];
      }

      if (category === 'deepsleep') {
        const sleeps: CrossPointSettings['sleepScreen'][] = [
          'slideshow',
          'cover',
          'dark',
          'light',
          'quick-resume',
        ];
        const intervals: DeepSleepIntervalSec[] = [30, 60, 90, 120];
        const countInFolder = slideshowImages.filter(
          (img) => img.folder === settings.slideshowFolder
        ).length;
        return [
          {
            label: 'Deep Sleep Mode',
            value: settings.sleepScreen.toUpperCase(),
            cycle: (d = 1) =>
              onUpdateSettings({
                sleepScreen:
                  sleeps[(sleeps.indexOf(settings.sleepScreen) + d + sleeps.length) % sleeps.length],
              }),
          },
          {
            label: 'Slideshow Folder',
            sub: `${countInFolder} photos in folder`,
            value: settings.slideshowFolder,
            cycle: (d = 1) =>
              onUpdateSettings({
                slideshowFolder:
                  folders[(Math.max(0, folders.indexOf(settings.slideshowFolder)) + d + folders.length) % folders.length],
              }),
          },
          {
            label: 'Slide Duration',
            sub: 'Adjust time per picture (30s–120s)',
            value: `${settings.deepSleepIntervalSec}s`,
            cycle: (d = 1) =>
              onUpdateSettings({
                deepSleepIntervalSec:
                  intervals[
                    (intervals.indexOf(settings.deepSleepIntervalSec) + d + intervals.length) %
                      intervals.length
                  ],
              }),
          },
          {
            label: 'Select Local Image Folder',
            sub: 'Import a folder of photos from your device',
            value: 'BROWSE',
            cycle: () => folderInputRef.current?.click(),
          },
          {
            label: 'Solar + Lunar Lock Overlay',
            value: settings.slideshowShowCalendarOverlay ? 'ON' : 'OFF',
            cycle: () =>
              onUpdateSettings({
                slideshowShowCalendarOverlay: !settings.slideshowShowCalendarOverlay,
              }),
          },
          {
            label: 'Preview Deep Sleep Now',
            value: 'LAUNCH',
            cycle: onEnterDeepSleep,
          },
        ];
      }

      if (category === 'reader') {
        const curFontIdx = Math.max(
          0,
          VIETNAMESE_FONT_OPTIONS.findIndex((f) => f.id === settings.fontFamily)
        );
        const curFont = VIETNAMESE_FONT_OPTIONS[curFontIdx];
        const heights: CrossPointSettings['lineHeightPercent'][] = [110, 125, 145, 160, 175];
        const aligns: CrossPointSettings['paragraphAlignment'][] = [
          'justified',
          'left',
          'center',
          'right',
        ];
        return [
          {
            label: 'Vietnamese Font',
            sub: curFont.category,
            value: curFont.label,
            cycle: (d = 1) => {
              const next =
                VIETNAMESE_FONT_OPTIONS[
                  (curFontIdx + d + VIETNAMESE_FONT_OPTIONS.length) % VIETNAMESE_FONT_OPTIONS.length
                ];
              onUpdateSettings({ fontFamily: next.id });
            },
          },
          {
            label: 'Font Size',
            value: `${settings.fontPointSize} pt`,
            cycle: (d = 1) =>
              onUpdateSettings({
                fontPointSize: Math.min(24, Math.max(11, settings.fontPointSize + d)),
              }),
          },
          {
            label: 'Line Spacing',
            value: `${settings.lineHeightPercent}%`,
            cycle: (d = 1) =>
              onUpdateSettings({
                lineHeightPercent:
                  heights[
                    (heights.indexOf(settings.lineHeightPercent) + d + heights.length) % heights.length
                  ],
              }),
          },
          {
            label: 'Screen Margin',
            value: `${settings.screenMargin} px`,
            cycle: (d = 1) =>
              onUpdateSettings({
                screenMargin: Math.min(36, Math.max(8, settings.screenMargin + d * 4)),
              }),
          },
          {
            label: 'Paragraph Align',
            value: settings.paragraphAlignment,
            cycle: (d = 1) =>
              onUpdateSettings({
                paragraphAlignment:
                  aligns[(aligns.indexOf(settings.paragraphAlignment) + d + aligns.length) % aligns.length],
              }),
          },
        ];
      }

      if (category === 'controls') {
        return [
          {
            label: 'Front Button Order',
            value:
              settings.frontButtonLayout === 'back-confirm-left-right'
                ? 'Back · OK · L · R'
                : 'L · R · Back · OK',
            cycle: () =>
              onUpdateSettings({
                frontButtonLayout:
                  settings.frontButtonLayout === 'back-confirm-left-right'
                    ? 'left-right-back-confirm'
                    : 'back-confirm-left-right',
              }),
          },
          {
            label: 'Side Buttons',
            value: settings.sideButtonLayout,
            cycle: () => {
              const opts: CrossPointSettings['sideButtonLayout'][] = [
                'prev-next',
                'next-prev',
                'disabled',
              ];
              onUpdateSettings({
                sideButtonLayout:
                  opts[(opts.indexOf(settings.sideButtonLayout) + 1) % opts.length],
              });
            },
          },
        ];
      }

      if (category === 'apps') {
        return TOGGLEABLE_APPS.map((app) => {
          const isHidden = settings.hiddenApps.includes(app.id);
          return {
            label: app.label,
            value: isHidden ? 'HIDDEN' : 'VISIBLE',
            cycle: () => {
              const next = isHidden
                ? settings.hiddenApps.filter((id) => id !== app.id)
                : [...settings.hiddenApps, app.id];
              onUpdateSettings({ hiddenApps: next });
            },
          };
        });
      }

      if (category === 'system') {
        const sounds: CrossPointSettings['soundFeedback'][] = ['off', 'low', 'medium', 'high'];
        return [
          {
            label: 'Sound Feedback',
            value: settings.soundFeedback,
            cycle: (d = 1) =>
              onUpdateSettings({
                soundFeedback:
                  sounds[(sounds.indexOf(settings.soundFeedback) + d + sounds.length) % sounds.length],
              }),
          },
          {
            label: 'Show File Extensions',
            value: settings.showFileExtensions ? 'ON' : 'OFF',
            cycle: () => onUpdateSettings({ showFileExtensions: !settings.showFileExtensions }),
          },
          {
            label: 'Daily Reading Goal',
            value: `${settings.dailyGoalMinutes} min`,
            cycle: (d = 1) =>
              onUpdateSettings({
                dailyGoalMinutes: Math.min(180, Math.max(10, settings.dailyGoalMinutes + d * 5)),
              }),
          },
          {
            label: 'Reset All Local Data',
            value: 'RESET',
            cycle: onResetStorage,
          },
        ];
      }
      return [];
    }, [category, settings, slideshowImages, folders, onUpdateSettings, onEnterDeepSleep, onResetStorage]);

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;

    if (!category) {
      if (btn === 'Back') onBack();
      else if (btn === 'Up' || btn === 'Left') {
        setSelected((p) => (p - 1 + CATEGORIES.length) % CATEGORIES.length);
      } else if (btn === 'Down' || btn === 'Right') {
        setSelected((p) => (p + 1) % CATEGORIES.length);
      } else if (btn === 'Confirm') {
        setCategory(CATEGORIES[selected].id);
        setSelected(0);
      }
      return;
    }

    if (btn === 'Back') {
      setCategory(null);
      setSelected(0);
    } else if (btn === 'Up') {
      setSelected((p) => (p - 1 + items.length) % Math.max(1, items.length));
    } else if (btn === 'Down') {
      setSelected((p) => (p + 1) % Math.max(1, items.length));
    } else if (btn === 'Left') {
      items[selected]?.cycle(-1);
    } else if (btn === 'Right' || btn === 'Confirm') {
      items[selected]?.cycle(1);
    }
  }, [lastButtonEvent, category, selected, items, onBack]);

  return (
    <>
      <StatusBar settings={settings} leftLabel="Settings" />
      <PageHeader
        title={category ? CATEGORIES.find((c) => c.id === category)?.label || 'Settings' : 'Settings'}
        subtitle={category ? 'Submenu' : '6 Groups'}
      />

      <div className="cm-list">
        {!category
          ? CATEGORIES.map((cat, idx) => (
              <div
                key={cat.id}
                className="cm-row"
                data-selected={selected === idx}
                onClick={() => {
                  setCategory(cat.id);
                  setSelected(0);
                }}
              >
                <div>
                  <div className="cm-row-title">{cat.label}</div>
                  <div className="cm-row-sub">{cat.desc}</div>
                </div>
                <span className="cm-pill">Open</span>
              </div>
            ))
          : items.map((item, idx) => (
              <div
                key={item.label}
                className="cm-row"
                data-selected={selected === idx}
                onClick={() => {
                  setSelected(idx);
                  item.cycle(1);
                }}
              >
                <div>
                  <div className="cm-row-title">{item.label}</div>
                  {item.sub && <div className="cm-row-sub">{item.sub}</div>}
                </div>
                <span className="cm-pill">{item.value}</span>
              </div>
            ))}
      </div>

      <input
        ref={folderInputRef}
        type="file"
        multiple
        accept="image/*"
        webkitdirectory=""
        style={{ display: 'none' }}
        onChange={(e) => void handleFolderPicked(e.target.files)}
      />

      <ButtonHints
        settings={settings}
        labels={['Back', category ? 'Toggle' : 'Open', category ? '− / Prev' : 'Up', category ? '+ / Next' : 'Down']}
        onPress={onButton}
      />
    </>
  );
};
