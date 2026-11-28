import React, { useEffect, useState } from 'react';
import { ButtonHints, StatusBar } from '../../components/EInkChrome';
import { CrossPointSettings, LogicalButton } from '../../types';
import { computeChineseAlmanac } from '../../utils/almanac';

interface StandbyAppProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBack: () => void;
}

export const StandbyApp: React.FC<StandbyAppProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onBack,
}) => {
  const [faceIdx, setFaceIdx] = useState(0); // 0 = Sloppy Clock, 1 = Chinese Almanac
  const [immersive, setImmersive] = useState(false);
  const [localInvert, setLocalInvert] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 5000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;
    if (btn === 'Back') onBack();
    else if (btn === 'Left' || btn === 'Right') {
      setFaceIdx((f) => (f === 0 ? 1 : 0));
    } else if (btn === 'Confirm') {
      setImmersive((v) => !v);
    } else if (btn === 'Up' || btn === 'Down') {
      setLocalInvert((v) => !v);
    }
  }, [lastButtonEvent, onBack]);

  const almanac = React.useMemo(() => computeChineseAlmanac(now), [now]);
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dateLine = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background: localInvert ? 'var(--ink)' : 'var(--paper)',
        color: localInvert ? 'var(--paper)' : 'var(--ink)',
      }}
    >
      {!immersive && <StatusBar settings={settings} leftLabel="Standby" />}

      <div
        className="cm-body"
        style={{
          padding: 24,
          justifyContent: 'space-between',
          alignItems: 'center',
          textAlign: 'center',
        }}
        onClick={() => setFaceIdx((f) => (f === 0 ? 1 : 0))}
      >
        {faceIdx === 0 ? (
          /* Sloppy Clock Face */
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              width: '100%',
            }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                opacity: 0.72,
              }}
            >
              {dateLine}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                fontFamily: '"Avenir Next", Impact, system-ui, sans-serif',
                fontWeight: 900,
                fontSize: 108,
                lineHeight: 0.9,
                letterSpacing: '-0.04em',
              }}
            >
              <span style={{ transform: 'rotate(-4deg) translateY(-6px)' }}>{hh[0]}</span>
              <span style={{ transform: 'rotate(3deg) translateY(5px)' }}>{hh[1]}</span>
              <span style={{ fontSize: 72, opacity: 0.85, transform: 'translateY(-4px)' }}>:</span>
              <span style={{ transform: 'rotate(-3deg) translateY(4px)' }}>{mm[0]}</span>
              <span style={{ transform: 'rotate(5deg) translateY(-5px)' }}>{mm[1]}</span>
            </div>

            <div
              style={{
                marginTop: 10,
                padding: '6px 14px',
                border: '2px solid currentColor',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              Sloppy Clock · Tap or L/R for Almanac
            </div>
          </div>
        ) : (
          /* Chinese Almanac Face (老黄历) */
          <div
            style={{
              flex: 1,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              border: '3px solid currentColor',
              padding: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderBottom: '2px solid currentColor',
                paddingBottom: 10,
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              <span>{almanac.gregDateStr}</span>
              <span>{almanac.weekdayStr}</span>
            </div>

            <div style={{ padding: '14px 0' }}>
              <div style={{ fontSize: 14, fontWeight: 700, opacity: 0.8 }}>
                {almanac.yearGanZhi}({almanac.zodiac})年 · {almanac.monthGanZhi}月 · {almanac.dayGanZhi}日
              </div>
              <div
                style={{
                  fontFamily: 'Georgia, serif',
                  fontSize: 46,
                  fontWeight: 900,
                  margin: '12px 0 8px',
                  letterSpacing: '0.06em',
                }}
              >
                {almanac.lunarDateStr}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>
                节气：{almanac.currentTerm} · 距{almanac.nextTerm} {almanac.daysToNextTerm}天 · {almanac.clash}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                borderTop: '2px solid currentColor',
                paddingTop: 14,
                textAlign: 'left',
              }}
            >
              <div style={{ borderRight: '1px solid currentColor', paddingRight: 10 }}>
                <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 6 }}>宜</div>
                <div style={{ fontSize: 14, lineHeight: 1.6, fontWeight: 600 }}>
                  {almanac.yi.join(' · ')}
                </div>
              </div>
              <div style={{ paddingLeft: 4 }}>
                <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 6 }}>忌</div>
                <div style={{ fontSize: 14, lineHeight: 1.6, fontWeight: 600 }}>
                  {almanac.ji.join(' · ')}
                </div>
              </div>
            </div>
          </div>
        )}

        {!immersive && (
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            {[0, 1].map((idx) => (
              <span
                key={idx}
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  border: '2px solid currentColor',
                  background: faceIdx === idx ? 'currentColor' : 'transparent',
                }}
              />
            ))}
          </div>
        )}
      </div>

      {!immersive && (
        <ButtonHints
          settings={settings}
          labels={['Back', 'Immersive', 'Prev Face', 'Next Face']}
          onPress={onButton}
        />
      )}
    </div>
  );
};
