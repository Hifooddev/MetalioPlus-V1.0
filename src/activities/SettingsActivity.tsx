import React, { useMemo, useRef, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../components/EInkChrome';
import {
  AppId,
  CrossPointSettings,
  DeepSleepIntervalSec,
  DeviceProfileSpec,
  LogicalButton,
  MenuBarPosition,
  SlideshowImage,
  VIETNAMESE_FONT_OPTIONS,
} from '../types';
import { useButtonEvent } from '../utils/useButtonEvent';

interface SettingsActivityProps {
  settings: CrossPointSettings;
  deviceProfile: DeviceProfileSpec;
  canvasWidth: number;
  canvasHeight: number;
  slideshowImages: SlideshowImage[];
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onUpdateSettings: (patch: Partial<CrossPointSettings>) => void;
  onAddSlideshowImages: (images: SlideshowImage[]) => void;
  onEnterDeepSleep: () => void;
  onResetStorage: () => void;
  onBack: () => void;
}

type CategoryId = 'wifi' | 'display' | 'deepsleep' | 'reader' | 'controls' | 'system' | 'apps' | 'about';

interface WifiNetworkEntry {
  ssid: string;
  secured: boolean;
  signal: 'Strong' | 'Good' | 'Fair';
}

const DEFAULT_WIFI_NETWORKS: WifiNetworkEntry[] = [
  { ssid: 'CrossMux-5G', secured: true, signal: 'Strong' },
  { ssid: 'Home-Fiber', secured: true, signal: 'Strong' },
  { ssid: 'Cafe-Guest', secured: false, signal: 'Good' },
  { ssid: 'Studio-2.4G', secured: true, signal: 'Fair' },
];

const CATEGORIES: Array<{ id: CategoryId; label: string; desc: string }> = [
  { id: 'wifi', label: 'Wi-Fi Connection', desc: 'Connect wireless network & local web bridge' },
  { id: 'display', label: 'Display & MetalioPlus', desc: 'MetalioPlus V1.0, Menu Bar pos, dark mode' },
  { id: 'deepsleep', label: 'Deep Sleep Slideshow', desc: 'Folder picker, 30s–120s timer, calendar' },
  { id: 'reader', label: 'Vietnamese Fonts & Text', desc: '8 Vietnamese fonts, size, spacing, margins' },
  { id: 'controls', label: 'Controls', desc: 'Front & side button layout' },
  { id: 'apps', label: 'App Visibility', desc: 'Show or hide apps in launcher' },
  { id: 'system', label: 'System', desc: 'Extensions, audio, daily goal, reset' },
  { id: 'about', label: 'About', desc: 'Device hardware & OS version info' },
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
  deviceProfile,
  canvasWidth,
  canvasHeight,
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
  const [wifiScanning, setWifiScanning] = useState(false);
  const [joiningTarget, setJoiningTarget] = useState<{ ssid: string; custom: boolean } | null>(null);
  const [customSsid, setCustomSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const savedSsids = settings.wifiSavedSsids ?? ['CrossMux-5G'];
  const wifiEnabled = settings.wifiEnabled ?? true;
  const wifiSsid = settings.wifiSsid ?? '';
  const isMetalio = settings.uiTheme === 'metalioplus';

  const wifiNetworks = useMemo(() => {
    const map = new Map<string, WifiNetworkEntry>();
    for (const net of DEFAULT_WIFI_NETWORKS) map.set(net.ssid, net);
    for (const s of savedSsids) {
      if (s && !map.has(s)) map.set(s, { ssid: s, secured: true, signal: 'Good' });
    }
    if (wifiSsid && !map.has(wifiSsid)) {
      map.set(wifiSsid, { ssid: wifiSsid, secured: true, signal: 'Strong' });
    }
    return Array.from(map.values());
  }, [savedSsids, wifiSsid]);

  const connectWifi = (ssid: string) => {
    const clean = ssid.trim();
    if (!clean) return;
    const nextSaved = savedSsids.includes(clean) ? savedSsids : [...savedSsids, clean];
    onUpdateSettings({
      wifiEnabled: true,
      wifiSsid: clean,
      wifiSavedSsids: nextSaved,
    });
    setJoiningTarget(null);
    setCustomSsid('');
    setWifiPassword('');
  };

  const triggerWifiScan = () => {
    setWifiScanning(true);
    window.setTimeout(() => setWifiScanning(false), 550);
  };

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
            label: 'Front Light',
            sub: 'Screen backlight brightness (0%–100%)',
            value: `${settings.frontLight ?? 80}%`,
            cycle: (d = 1) =>
              onUpdateSettings({
                frontLight: Math.min(100, Math.max(0, (settings.frontLight ?? 80) + d * 10)),
              }),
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
            label: 'Volume',
            sub: 'On-screen master audio level (0%–100%)',
            value: `${settings.soundFeedback === 'off' ? 0 : (settings.volumeLevel ?? 60)}%`,
            cycle: (d = 1) => {
              const cur = settings.soundFeedback === 'off' ? 0 : (settings.volumeLevel ?? 60);
              const next = Math.min(100, Math.max(0, cur + d * 10));
              onUpdateSettings({
                volumeLevel: next,
                soundFeedback: next > 0 && settings.soundFeedback === 'off' ? 'medium' : settings.soundFeedback,
              });
            },
          },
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

      if (category === 'about') {
        const themeLabel =
          settings.uiTheme === 'metalioplus'
            ? 'MetalioPlus V1.0'
            : settings.uiTheme.toUpperCase();
        return [
          {
            label: 'OS Version',
            sub: 'CrossMux E-Reader Operating System',
            value: themeLabel,
            cycle: () => {},
          },
          {
            label: 'Device Model',
            sub: 'Active Hardware Profile',
            value: deviceProfile.name,
            cycle: () => {},
          },
          {
            label: 'Hardware Specs',
            sub: `Side input: ${deviceProfile.sideLabel}`,
            value: deviceProfile.product,
            cycle: () => {},
          },
          {
            label: 'Display Panel',
            sub: `Orientation: ${settings.orientation}`,
            value: `${canvasWidth} × ${canvasHeight} px`,
            cycle: () => {},
          },
          {
            label: 'Front Light',
            sub: `Dark Mode: ${settings.screenInverted ? 'ON' : 'OFF'}`,
            value: `${settings.frontLight ?? 80}%`,
            cycle: () => {},
          },
          {
            label: 'Menu Bar Position',
            sub: `Buttons: ${
              settings.frontButtonLayout === 'back-confirm-left-right'
                ? 'Back · OK · L · R'
                : 'L · R · Back · OK'
            }`,
            value: settings.menuBarPosition.toUpperCase(),
            cycle: () => {},
          },
          {
            label: 'Wi-Fi',
            sub: wifiEnabled && wifiSsid ? 'IP: 192.168.1.104 · crosspoint.local' : 'Wireless Network',
            value: wifiEnabled && wifiSsid ? wifiSsid : wifiEnabled ? 'Not Connected' : 'OFF',
            cycle: () => {},
          },
          {
            label: 'Firmware Build',
            sub: 'Vietnamese 8-Font & Deep Sleep Edition',
            value: 'v1.0.0',
            cycle: () => {},
          },
        ];
      }
      return [];
    }, [
      category,
      settings,
      deviceProfile,
      canvasWidth,
      canvasHeight,
      slideshowImages,
      folders,
      onUpdateSettings,
      onEnterDeepSleep,
      onResetStorage,
    ]);

  useButtonEvent(lastButtonEvent, (btn) => {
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

    if (category === 'wifi') {
      if (btn === 'Back') {
        if (joiningTarget) {
          setJoiningTarget(null);
          setWifiPassword('');
        } else {
          setCategory(null);
          setSelected(0);
        }
        return;
      }
      const totalRows = wifiEnabled ? 1 + wifiNetworks.length : 1;
      if (btn === 'Up') {
        setSelected((p) => (p - 1 + totalRows) % totalRows);
      } else if (btn === 'Down') {
        setSelected((p) => (p + 1) % totalRows);
      } else if (btn === 'Left' || btn === 'Right' || btn === 'Confirm') {
        if (selected === 0) {
          onUpdateSettings({ wifiEnabled: !wifiEnabled });
        } else if (wifiEnabled) {
          const net = wifiNetworks[selected - 1];
          if (net) {
            if (!net.secured || savedSsids.includes(net.ssid)) connectWifi(net.ssid);
            else {
              setJoiningTarget({ ssid: net.ssid, custom: false });
              setWifiPassword('');
            }
          }
        }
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
  });

  return (
    <>
      <StatusBar settings={settings} leftLabel="Settings" />
      <PageHeader
        title={category ? CATEGORIES.find((c) => c.id === category)?.label || 'Settings' : 'Settings'}
        subtitle={
          category === 'wifi'
            ? wifiEnabled && wifiSsid
              ? 'Connected'
              : wifiEnabled
              ? 'Ready'
              : 'Off'
            : category === 'about'
            ? 'Device & OS Info'
            : category
            ? 'Submenu'
            : '8 Groups'
        }
      />

      {category === 'wifi' ? (
        <div className="cm-list" style={{ gap: 10 }}>
          {/* Wi-Fi Power Toggle */}
          <div
            className="cm-row"
            data-selected={selected === 0}
            onClick={() => {
              setSelected(0);
              onUpdateSettings({ wifiEnabled: !wifiEnabled });
            }}
          >
            <div>
              <div className="cm-row-title">Wi-Fi Radio</div>
              <div className="cm-row-sub">
                {wifiEnabled
                  ? wifiSsid
                    ? `Connected to ${wifiSsid}`
                    : 'Enabled · Choose a network below'
                  : 'Turn on Wi-Fi to connect and transfer books'}
              </div>
            </div>
            <span className="cm-pill">{wifiEnabled ? 'ON' : 'OFF'}</span>
          </div>

          {wifiEnabled && (
            <>
              {/* Active Connection Summary Card */}
              {wifiSsid && (
                <div
                  className={isMetalio ? 'ios-glass-card' : undefined}
                  style={{
                    border: isMetalio ? undefined : '2px solid var(--ink)',
                    padding: '10px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 13, fontWeight: 800 }}>● {wifiSsid}</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#30d158' }}>Connected</span>
                  </div>
                  <div style={{ fontSize: 11.5, opacity: 0.78 }}>
                    IP: 192.168.1.104 · Host: crosspoint.local · {navigator.onLine ? 'Internet Online' : 'Local Only'}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ wifiSsid: '' })}
                      style={{
                        border: '1px solid rgba(128,128,128,0.45)',
                        borderRadius: isMetalio ? 999 : 0,
                        background: 'transparent',
                        color: 'var(--ink)',
                        padding: '3px 10px',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Disconnect
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          wifiSsid: '',
                          wifiSavedSsids: savedSsids.filter((s) => s !== wifiSsid),
                        })
                      }
                      style={{
                        border: '1px solid rgba(255,69,58,0.6)',
                        borderRadius: isMetalio ? 999 : 0,
                        background: 'transparent',
                        color: '#ff453a',
                        padding: '3px 10px',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Forget Network
                    </button>
                  </div>
                </div>
              )}

              {/* Password / Custom SSID Prompt */}
              {joiningTarget && (
                <div
                  className={isMetalio ? 'ios-glass-card' : undefined}
                  style={{
                    border: '2px solid #0a84ff',
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 800 }}>
                    {joiningTarget.custom
                      ? 'Join Other Wi-Fi Network'
                      : `Enter Password for "${joiningTarget.ssid}"`}
                  </div>
                  {joiningTarget.custom && (
                    <input
                      type="text"
                      placeholder="Network Name (SSID)"
                      value={customSsid}
                      onChange={(e) => setCustomSsid(e.target.value)}
                      style={{
                        padding: '7px 10px',
                        borderRadius: isMetalio ? 10 : 0,
                        border: '1px solid rgba(128,128,128,0.45)',
                        background: 'transparent',
                        color: 'var(--ink)',
                        fontSize: 12.5,
                      }}
                    />
                  )}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Wi-Fi Password"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '7px 10px',
                        borderRadius: isMetalio ? 10 : 0,
                        border: '1px solid rgba(128,128,128,0.45)',
                        background: 'transparent',
                        color: 'var(--ink)',
                        fontSize: 12.5,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      style={{
                        border: '1px solid rgba(128,128,128,0.45)',
                        borderRadius: isMetalio ? 10 : 0,
                        background: 'transparent',
                        color: 'var(--ink)',
                        padding: '0 10px',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setJoiningTarget(null);
                        setWifiPassword('');
                      }}
                      style={{
                        border: '1px solid rgba(128,128,128,0.45)',
                        borderRadius: isMetalio ? 999 : 0,
                        background: 'transparent',
                        color: 'var(--ink)',
                        padding: '5px 12px',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        connectWifi(joiningTarget.custom ? customSsid : joiningTarget.ssid)
                      }
                      style={{
                        border: 'none',
                        borderRadius: isMetalio ? 999 : 0,
                        background: '#0a84ff',
                        color: '#ffffff',
                        padding: '5px 14px',
                        fontSize: 11.5,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Connect
                    </button>
                  </div>
                </div>
              )}

              {/* Nearby Networks Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '2px 4px',
                  fontSize: 11,
                  fontWeight: 800,
                  opacity: 0.78,
                }}
              >
                <span>AVAILABLE NETWORKS</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    onClick={triggerWifiScan}
                    style={{
                      border: '1px solid rgba(128,128,128,0.4)',
                      borderRadius: isMetalio ? 999 : 0,
                      background: 'transparent',
                      color: 'var(--ink)',
                      padding: '2px 9px',
                      fontSize: 10.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {wifiScanning ? 'Scanning…' : '↻ Scan'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomSsid('');
                      setWifiPassword('');
                      setJoiningTarget({ ssid: '', custom: true });
                    }}
                    style={{
                      border: '1px solid rgba(128,128,128,0.4)',
                      borderRadius: isMetalio ? 999 : 0,
                      background: 'transparent',
                      color: 'var(--ink)',
                      padding: '2px 9px',
                      fontSize: 10.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    + Other
                  </button>
                </div>
              </div>

              {/* Networks List */}
              {wifiNetworks.map((net, i) => {
                const rowIdx = i + 1;
                const isConnected = wifiSsid === net.ssid;
                const isSaved = savedSsids.includes(net.ssid);
                return (
                  <div
                    key={net.ssid}
                    className="cm-row"
                    data-selected={selected === rowIdx}
                    onClick={() => {
                      setSelected(rowIdx);
                      if (isConnected) return;
                      if (!net.secured || isSaved) connectWifi(net.ssid);
                      else {
                        setWifiPassword('');
                        setJoiningTarget({ ssid: net.ssid, custom: false });
                      }
                    }}
                  >
                    <div>
                      <div className="cm-row-title">
                        {net.ssid} {net.secured ? '🔒' : ''}
                      </div>
                      <div className="cm-row-sub">
                        {net.signal} signal · {net.secured ? (isSaved ? 'Saved' : 'WPA2') : 'Open'}
                      </div>
                    </div>
                    <span className="cm-pill">{isConnected ? 'Connected' : 'Join'}</span>
                  </div>
                );
              })}
            </>
          )}
        </div>
      ) : (
        <div className="cm-list">
          {!category
            ? CATEGORIES.map((cat, idx) => {
                const dynamicDesc =
                  cat.id === 'wifi'
                    ? wifiEnabled && wifiSsid
                      ? `Connected · ${wifiSsid}`
                      : wifiEnabled
                      ? 'Enabled · Not connected'
                      : 'Wi-Fi Off'
                    : cat.desc;
                return (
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
                      <div className="cm-row-sub">{dynamicDesc}</div>
                    </div>
                    <span className="cm-pill">Open</span>
                  </div>
                );
              })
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
      )}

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
        labels={[
          'Back',
          category === 'about' ? '' : category ? (category === 'wifi' ? 'Select' : 'Toggle') : 'Open',
          category && category !== 'about' && category !== 'wifi' ? '− / Prev' : 'Up',
          category && category !== 'about' && category !== 'wifi' ? '+ / Next' : 'Down',
        ]}
        onPress={onButton}
      />
    </>
  );
};
