import React, { useEffect, useMemo, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../../components/EInkChrome';
import { ClippingEntry, CrossPointSettings, LogicalButton, ReadingStatsState } from '../../types';
import { dateKeyFor } from '../../utils/storage';

interface ReadingStatsAppProps {
  settings: CrossPointSettings;
  stats: ReadingStatsState;
  clippings: ClippingEntry[];
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBack: () => void;
}

type StatsTab = 'overview' | 'heatmap' | 'books' | 'clippings';
const TABS: StatsTab[] = ['overview', 'heatmap', 'books', 'clippings'];

function formatDuration(ms: number): string {
  const totalMin = Math.round(ms / 60000);
  if (totalMin < 60) return `${totalMin}m`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export const ReadingStatsApp: React.FC<ReadingStatsAppProps> = ({
  settings,
  stats,
  clippings,
  lastButtonEvent,
  onButton,
  onBack,
}) => {
  const [tab, setTab] = useState<StatsTab>('overview');

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;
    if (btn === 'Back') onBack();
    else if (btn === 'Left' || btn === 'Up') {
      setTab((t) => TABS[(TABS.indexOf(t) - 1 + TABS.length) % TABS.length]);
    } else if (btn === 'Right' || btn === 'Down' || btn === 'Confirm') {
      setTab((t) => TABS[(TABS.indexOf(t) + 1) % TABS.length]);
    }
  }, [lastButtonEvent, onBack]);

  const summary = useMemo(() => {
    const todayKey = dateKeyFor();
    const todayMs = stats.days[todayKey] || 0;
    let totalMs = 0;
    let recent7Ms = 0;
    let recent30Ms = 0;

    const now = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const ms = stats.days[dateKeyFor(d)] || 0;
      totalMs += ms;
      if (i < 7) recent7Ms += ms;
      if (i < 30) recent30Ms += ms;
    }

    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const ms = stats.days[dateKeyFor(d)] || 0;
      if (ms > 0) streak++;
      else if (i > 0) break;
    }

    const bookList = Object.values(stats.books).sort((a, b) => b.lastReadAt - a.lastReadAt);
    const finishedCount = bookList.filter((b) => b.completed).length;

    return { todayMs, totalMs, recent7Ms, recent30Ms, streak, bookList, finishedCount };
  }, [stats]);

  const heatmapCells = useMemo(() => {
    const cells: Array<{ key: string; minutes: number }> = [];
    const now = new Date();
    // 12 weeks = 84 days
    for (let i = 83; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const k = dateKeyFor(d);
      cells.push({ key: k, minutes: Math.round((stats.days[k] || 0) / 60000) });
    }
    return cells;
  }, [stats]);

  const goalMs = settings.dailyGoalMinutes * 60000;
  const goalPct = Math.min(100, Math.round((summary.todayMs / Math.max(1, goalMs)) * 100));

  return (
    <>
      <StatusBar settings={settings} leftLabel="Reading Stats" />
      <PageHeader title="Reading Stats" subtitle={tab.toUpperCase()} />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          borderBottom: '2px solid var(--ink)',
          fontSize: 11,
          fontWeight: 800,
          textTransform: 'uppercase',
        }}
      >
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            style={{
              border: 'none',
              borderRight: '1px solid rgba(128,128,128,0.35)',
              padding: '9px 4px',
              background: tab === t ? 'var(--ink)' : 'transparent',
              color: tab === t ? 'var(--paper)' : 'var(--ink)',
              cursor: 'pointer',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="cm-body" style={{ padding: 18, overflowY: 'auto', gap: 14 }}>
        {tab === 'overview' && (
          <>
            <div style={{ border: '2px solid var(--ink)', padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800 }}>
                <span>TODAY&apos;S GOAL</span>
                <span>
                  {formatDuration(summary.todayMs)} / {settings.dailyGoalMinutes}m ({goalPct}%)
                </span>
              </div>
              <div style={{ marginTop: 8, height: 14, border: '2px solid var(--ink)', padding: 2 }}>
                <div style={{ width: `${goalPct}%`, height: '100%', background: 'var(--ink)' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: '7-Day Total', val: formatDuration(summary.recent7Ms) },
                { label: '30-Day Total', val: formatDuration(summary.recent30Ms) },
                { label: 'Current Streak', val: `${summary.streak} days` },
                { label: 'Books Finished', val: `${summary.finishedCount}` },
                { label: 'All-Time Read', val: formatDuration(summary.totalMs) },
                { label: 'Sessions', val: `${stats.totalSessions}` },
              ].map((m) => (
                <div key={m.label} style={{ border: '2px solid var(--ink)', padding: 12 }}>
                  <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', opacity: 0.72 }}>
                    {m.label}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{m.val}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'heatmap' && (
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 10, textTransform: 'uppercase' }}>
              Last 12 Weeks Activity (84 Days)
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(12, 1fr)',
                gap: 5,
                border: '2px solid var(--ink)',
                padding: 12,
              }}
            >
              {heatmapCells.map((cell) => {
                const level =
                  cell.minutes === 0 ? 0 : cell.minutes < 15 ? 1 : cell.minutes < 30 ? 2 : 3;
                const opacity = level === 0 ? 0.08 : level === 1 ? 0.35 : level === 2 ? 0.68 : 1;
                return (
                  <div
                    key={cell.key}
                    title={`${cell.key}: ${cell.minutes} min`}
                    style={{
                      aspectRatio: '1 / 1',
                      border: '1px solid var(--ink)',
                      background: 'var(--ink)',
                      opacity,
                    }}
                  />
                );
              })}
            </div>
            <div style={{ marginTop: 10, fontSize: 11, opacity: 0.75 }}>
              Darker squares indicate longer daily reading duration. Hover any cell for exact minutes.
            </div>
          </div>
        )}

        {tab === 'books' && (
          <div style={{ borderTop: '2px solid var(--ink)' }}>
            {summary.bookList.map((b) => (
              <div key={b.bookId} className="cm-row">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="cm-row-title">{b.title}</div>
                  <div className="cm-row-sub">
                    {b.author} · {b.sessions} sessions · {formatDuration(b.totalMs)}
                  </div>
                </div>
                <span className="cm-pill">{b.completed ? 'Done' : `${b.lastProgressPercent}%`}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'clippings' && (
          <div>
            {clippings.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', opacity: 0.72, fontSize: 13 }}>
                No clippings saved yet. Open a book and choose &ldquo;Save Clipping&rdquo; in the Reader Menu.
              </div>
            ) : (
              clippings.map((c) => (
                <div
                  key={c.id}
                  style={{ border: '2px solid var(--ink)', padding: 12, marginBottom: 10 }}
                >
                  <div style={{ fontSize: 11, fontWeight: 800, opacity: 0.75 }}>
                    {c.bookTitle} · {c.chapterTitle}
                  </div>
                  <div style={{ fontFamily: 'Georgia, serif', fontSize: 14, marginTop: 6, lineHeight: 1.4 }}>
                    &ldquo;{c.text}&rdquo;
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <ButtonHints settings={settings} labels={['Back', 'Next Tab', 'Prev', 'Next']} onPress={onButton} />
    </>
  );
};
