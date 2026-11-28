import React, { useEffect, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../components/EInkChrome';
import {
  ActivityId,
  BookProgress,
  CrossPointSettings,
  LogicalButton,
  VirtualBook,
} from '../types';
import { computeChineseAlmanac } from '../utils/almanac';

interface HomeActivityProps {
  settings: CrossPointSettings;
  books: VirtualBook[];
  progressMap: Record<string, BookProgress>;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onNavigate: (activity: ActivityId) => void;
  onOpenBook: (bookId: string) => void;
  onEnterDeepSleep: () => void;
}

const MENU_ITEMS: Array<{
  id: string;
  label: string;
  subtitle: string;
  target: ActivityId | 'deep-sleep';
  code: string;
  tint: string;
}> = [
  { id: 'files', label: 'Files', subtitle: 'SD card & books', target: 'files', code: 'DIR', tint: '#0a84ff' },
  { id: 'library', label: 'Books', subtitle: 'Library & progress', target: 'library', code: 'LIB', tint: '#ff9f0a' },
  { id: 'standby', label: 'Calendar', subtitle: 'Solar & Lunar Âm lịch', target: 'app:standby', code: 'LỊCH', tint: '#ff375f' },
  { id: 'apps', label: 'App Folder', subtitle: 'Minesweeper, Games & Tools', target: 'apps', code: 'APP', tint: '#5e5ce6' },
  { id: 'minesweeper', label: 'Minesweeper', subtitle: '9×9 Classic Puzzle', target: 'app:minesweeper', code: 'MINE', tint: '#ff453a' },
  { id: 'transfer', label: 'Upload', subtitle: 'EPUB / TXT / Photos', target: 'transfer', code: 'WIFI', tint: '#30d158' },
  { id: 'sleep', label: 'Deep Sleep', subtitle: 'Slideshow mode', target: 'deep-sleep', code: 'ZZZ', tint: '#bf5af2' },
  { id: 'settings', label: 'Settings', subtitle: 'MetalioPlus V1.0 & Sleep', target: 'settings', code: 'CFG', tint: '#64d2ff' },
];

export const HomeActivity: React.FC<HomeActivityProps> = ({
  settings,
  books,
  progressMap,
  lastButtonEvent,
  onButton,
  onNavigate,
  onOpenBook,
  onEnterDeepSleep,
}) => {
  const recentBook = React.useMemo(() => {
    let best: VirtualBook | null = null;
    let bestTime = -1;
    for (const b of books) {
      const p = progressMap[b.id];
      const t = p ? p.lastReadAt : b.addedAt * 0.001;
      if (t > bestTime) {
        bestTime = t;
        best = b;
      }
    }
    return best || books[0] || null;
  }, [books, progressMap]);

  const recentProg = recentBook ? progressMap[recentBook.id] : undefined;
  const totalSlots = recentBook ? MENU_ITEMS.length + 1 : MENU_ITEMS.length;
  const [selected, setSelected] = useState(0);

  const almanac = React.useMemo(() => computeChineseAlmanac(new Date()), []);

  const activateTarget = React.useCallback(
    (target: ActivityId | 'deep-sleep') => {
      if (target === 'deep-sleep') onEnterDeepSleep();
      else onNavigate(target);
    },
    [onEnterDeepSleep, onNavigate]
  );

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;
    if (btn === 'Up' || btn === 'Left') {
      setSelected((prev) => (prev - 1 + totalSlots) % totalSlots);
    } else if (btn === 'Down' || btn === 'Right') {
      setSelected((prev) => (prev + 1) % totalSlots);
    } else if (btn === 'Confirm') {
      if (recentBook && selected === 0) {
        onOpenBook(recentBook.id);
      } else {
        const idx = recentBook ? selected - 1 : selected;
        const item = MENU_ITEMS[idx];
        if (item) activateTarget(item.target);
      }
    }
  }, [lastButtonEvent, totalSlots, selected, recentBook, onOpenBook, activateTarget]);

  const isMetalio = settings.uiTheme === 'metalioplus';
  const isInx = settings.uiTheme === 'inx';

  return (
    <>
      <StatusBar settings={settings} leftLabel="MetalioPlus V1.0" />
      {!isMetalio && (
        <PageHeader
          title="CrossMux"
          subtitle={isInx ? 'INX Tab' : settings.uiTheme === 'lyra' ? 'Lyra' : 'Classic'}
        />
      )}

      <div className="cm-body" style={{ padding: isMetalio ? '8px 16px 12px' : '14px 18px', gap: 12, overflowY: 'auto' }}>
        {/* MetalioPlus V1.0 Dual Normal & Lunar Calendar Widget */}
        {isMetalio && (
          <div
            className="ios-glass-card"
            onClick={() => onNavigate('app:standby')}
            style={{
              padding: '12px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#ff375f', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {almanac.weekdayVi} · Dương lịch
              </div>
              <div style={{ fontSize: 21, fontWeight: 800, marginTop: 2 }}>
                {almanac.gregFullVi}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.72 }}>Âm lịch · {almanac.yearCanChiVi}</div>
              <div style={{ fontSize: 14, fontWeight: 800, marginTop: 2 }}>
                {almanac.lunarShortVi} · {almanac.dayCanChiVi}
              </div>
            </div>
          </div>
        )}

        {/* Continue Reading Card */}
        {recentBook && (
          <div
            className={isMetalio ? 'ios-glass-card' : undefined}
            onClick={() => {
              setSelected(0);
              onOpenBook(recentBook.id);
            }}
            style={{
              border: isMetalio ? undefined : '2px solid var(--ink)',
              padding: '12px 15px',
              background:
                selected === 0
                  ? isMetalio
                    ? '#0a84ff'
                    : 'var(--ink)'
                  : undefined,
              color:
                selected === 0
                  ? isMetalio
                    ? '#ffffff'
                    : 'var(--paper)'
                  : 'var(--ink)',
              cursor: 'pointer',
              display: 'grid',
              gridTemplateColumns: recentBook.coverImage ? '54px 1fr' : '1fr',
              gap: 14,
              alignItems: 'center',
            }}
          >
            {recentBook.coverImage && (
              <img
                src={recentBook.coverImage}
                alt={recentBook.title}
                style={{
                  width: 54,
                  height: 74,
                  objectFit: 'cover',
                  borderRadius: isMetalio ? 10 : 0,
                  border: '1px solid rgba(128,128,128,0.35)',
                  filter: isMetalio ? 'none' : 'grayscale(100%) contrast(1.2)',
                }}
              />
            )}
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  opacity: 0.78,
                }}
              >
                Continue Reading · {recentBook.format}
              </div>
              <div
                style={{
                  fontSize: 17,
                  fontWeight: 700,
                  marginTop: 3,
                  lineHeight: 1.2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {recentBook.title}
              </div>
              <div style={{ fontSize: 12, opacity: 0.82, marginTop: 2 }}>{recentBook.author}</div>
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: isMetalio ? 999 : 0,
                    background: 'rgba(128,128,128,0.28)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${recentProg?.overallPercent ?? 0}%`,
                      height: '100%',
                      background: 'currentColor',
                    }}
                  />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700 }}>
                  {recentProg?.overallPercent ?? 0}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* MetalioPlus V1.0 Squircle App Grid OR Classic/INX Views */}
        {isMetalio ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 10,
              flex: 1,
              alignContent: 'start',
            }}
          >
            {MENU_ITEMS.map((item, i) => {
              const slotIdx = recentBook ? i + 1 : i;
              const isSel = selected === slotIdx;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelected(slotIdx);
                    activateTarget(item.target);
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 5,
                    cursor: 'pointer',
                    padding: '6px 4px',
                    borderRadius: 18,
                    background: isSel ? 'rgba(10, 132, 255, 0.16)' : 'transparent',
                    outline: isSel ? '2px solid #0a84ff' : 'none',
                  }}
                >
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 17,
                      background: `linear-gradient(145deg, ${item.tint}, ${item.tint}cc)`,
                      color: '#ffffff',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 800,
                      fontSize: 12.5,
                      letterSpacing: '0.04em',
                      boxShadow: '0 8px 18px rgba(0,0,0,0.16), inset 0 1px 1px rgba(255,255,255,0.45)',
                    }}
                  >
                    {item.code}
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, textAlign: 'center' }}>{item.label}</div>
                </div>
              );
            })}
          </div>
        ) : isInx ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 10,
              flex: 1,
              alignContent: 'start',
            }}
          >
            {MENU_ITEMS.map((item, i) => {
              const slotIdx = recentBook ? i + 1 : i;
              const isSel = selected === slotIdx;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelected(slotIdx);
                    activateTarget(item.target);
                  }}
                  style={{
                    border: '2px solid var(--ink)',
                    padding: '12px',
                    background: isSel ? 'var(--ink)' : 'transparent',
                    color: isSel ? 'var(--paper)' : 'var(--ink)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 74,
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 800, opacity: 0.75 }}>[{item.code}]</span>
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 800 }}>{item.label}</div>
                    <div style={{ fontSize: 11, opacity: 0.78 }}>{item.subtitle}</div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {MENU_ITEMS.map((item, i) => {
              const slotIdx = recentBook ? i + 1 : i;
              const isSel = selected === slotIdx;
              return (
                <div
                  key={item.id}
                  className="cm-row"
                  data-selected={isSel}
                  onClick={() => {
                    setSelected(slotIdx);
                    activateTarget(item.target);
                  }}
                >
                  <div>
                    <div className="cm-row-title">{item.label}</div>
                    <div className="cm-row-sub">{item.subtitle}</div>
                  </div>
                  <span className="cm-pill">{item.code}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ButtonHints settings={settings} labels={['', 'Open', 'Prev', 'Next']} onPress={onButton} />
    </>
  );
};
