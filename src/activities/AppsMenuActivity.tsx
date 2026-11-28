import React, { useEffect, useMemo, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../components/EInkChrome';
import { ActivityId, AppId, CrossPointSettings, LogicalButton } from '../types';

interface AppsMenuActivityProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onNavigate: (activity: ActivityId) => void;
  onBack: () => void;
}

interface AppCatalogEntry {
  id: AppId;
  title: string;
  subtitle: string;
  glyph: string;
  tint: string;
  target: ActivityId;
}

const APP_CATALOG: AppCatalogEntry[] = [
  { id: 'minesweeper', title: 'Minesweeper', subtitle: 'Classic 9×9 mine grid', glyph: 'MINE', tint: '#ff453a', target: 'app:minesweeper' },
  { id: 'reading-stats', title: 'Reading Stats', subtitle: 'Heatmap, goals & streaks', glyph: 'STAT', tint: '#0a84ff', target: 'app:reading-stats' },
  { id: 'standby', title: 'Dual Calendar', subtitle: 'Solar & Lunar + StandBy', glyph: 'LỊCH', tint: '#ff375f', target: 'app:standby' },
  { id: '2048', title: '2048', subtitle: '4×4 sliding tile puzzle', glyph: '2048', tint: '#ff9f0a', target: 'app:2048' },
  { id: 'sudoku', title: 'Sudoku', subtitle: '9×9 logic number grid', glyph: '9×9', tint: '#5e5ce6', target: 'app:sudoku' },
  { id: 'woodfish', title: 'Woodfish', subtitle: 'Mõ điện tử · Merit counter', glyph: '木鱼', tint: '#bf5af2', target: 'app:woodfish' },
  { id: 'calculator', title: 'Calculator', subtitle: 'Arithmetic keypad', glyph: 'CALC', tint: '#64d2ff', target: 'app:calculator' },
  { id: 'avatar', title: 'Ugly Avatar', subtitle: 'Procedural sketch portrait', glyph: 'FACE', tint: '#30d158', target: 'app:avatar' },
  { id: 'library', title: 'Library', subtitle: 'Book collection', glyph: 'LIB', tint: '#ff9f0a', target: 'library' },
  { id: 'transfer', title: 'File Transfer', subtitle: 'Upload EPUB / TXT', glyph: 'WIFI', tint: '#30d158', target: 'transfer' },
];

export const AppsMenuActivity: React.FC<AppsMenuActivityProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onNavigate,
  onBack,
}) => {
  const visibleApps = useMemo(
    () => APP_CATALOG.filter((a) => !settings.hiddenApps.includes(a.id)),
    [settings.hiddenApps]
  );
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;
    if (btn === 'Back') onBack();
    else if (btn === 'Up' || btn === 'Left') {
      setSelected((p) => (p - 1 + visibleApps.length) % Math.max(1, visibleApps.length));
    } else if (btn === 'Down' || btn === 'Right') {
      setSelected((p) => (p + 1) % Math.max(1, visibleApps.length));
    } else if (btn === 'Confirm' && visibleApps[selected]) {
      onNavigate(visibleApps[selected].target);
    }
  }, [lastButtonEvent, visibleApps, selected, onBack, onNavigate]);

  const isMetalio = settings.uiTheme === 'metalioplus';
  const useGrid = isMetalio || (settings.uiTheme === 'inx' && settings.inxAppsLayout === 'icons');

  return (
    <>
      <StatusBar settings={settings} leftLabel="App Folder" />
      <PageHeader title="App Folder" subtitle={`${visibleApps.length} Apps · MetalioPlus`} />

      {visibleApps.length === 0 ? (
        <div className="cm-body" style={{ display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
          <div>No apps enabled. Re-enable apps under Settings → App Visibility.</div>
        </div>
      ) : useGrid ? (
        <div
          className="cm-body"
          style={{
            padding: 14,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            overflowY: 'auto',
            alignContent: 'start',
          }}
        >
          {visibleApps.map((app, idx) => {
            const isSel = selected === idx;
            return (
              <div
                key={app.id}
                className={isMetalio ? 'ios-glass-card' : undefined}
                onClick={() => {
                  setSelected(idx);
                  onNavigate(app.target);
                }}
                style={{
                  border: isMetalio ? undefined : '2px solid var(--ink)',
                  borderRadius: isMetalio ? 18 : 0,
                  padding: '12px 6px',
                  background: isSel ? (isMetalio ? '#0a84ff' : 'var(--ink)') : undefined,
                  color: isSel ? (isMetalio ? '#ffffff' : 'var(--paper)') : 'var(--ink)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  minHeight: 102,
                  cursor: 'pointer',
                  gap: 7,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: isMetalio ? 14 : 0,
                    border: isMetalio ? 'none' : '2px solid currentColor',
                    background: isMetalio
                      ? isSel
                        ? 'rgba(255,255,255,0.22)'
                        : `linear-gradient(145deg, ${app.tint}, ${app.tint}cc)`
                      : 'transparent',
                    color: isMetalio ? '#ffffff' : 'inherit',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 900,
                    fontSize: 12,
                    boxShadow: isMetalio ? '0 6px 14px rgba(0,0,0,0.16)' : 'none',
                  }}
                >
                  {app.glyph}
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 800, lineHeight: 1.15 }}>{app.title}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="cm-list">
          {visibleApps.map((app, idx) => (
            <div
              key={app.id}
              className="cm-row"
              data-selected={selected === idx}
              onClick={() => {
                setSelected(idx);
                onNavigate(app.target);
              }}
            >
              <div>
                <div className="cm-row-title">{app.title}</div>
                <div className="cm-row-sub">{app.subtitle}</div>
              </div>
              <span className="cm-pill">{app.glyph}</span>
            </div>
          ))}
        </div>
      )}

      <ButtonHints settings={settings} labels={['Back', 'Open', 'Up', 'Down']} onPress={onButton} />
    </>
  );
};
