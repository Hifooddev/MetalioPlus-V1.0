import React, { useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../../components/EInkChrome';
import { CrossPointSettings, LogicalButton } from '../../types';
import { playFeedbackSound } from '../../utils/sound';
import { loadWoodfishCount, saveWoodfishCount } from '../../utils/storage';
import { useButtonEvent } from '../../utils/useButtonEvent';

interface WoodfishAppProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBack: () => void;
}

export const WoodfishApp: React.FC<WoodfishAppProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onBack,
}) => {
  const [total, setTotal] = useState(() => loadWoodfishCount());
  const [knocking, setKnocking] = useState(false);

  const knock = React.useCallback(() => {
    setTotal((prev) => {
      const next = prev + 1;
      saveWoodfishCount(next);
      return next;
    });
    setKnocking(true);
    playFeedbackSound(
      'tap',
      settings.soundFeedback === 'off' ? 'low' : settings.soundFeedback,
      settings.volumeLevel
    );
    window.setTimeout(() => setKnocking(false), 180);
  }, [settings.soundFeedback, settings.volumeLevel]);

  useButtonEvent(lastButtonEvent, (btn) => {
    if (btn === 'Back') onBack();
    else if (btn === 'Confirm' || btn === 'Left' || btn === 'Right' || btn === 'Up' || btn === 'Down') {
      knock();
    }
  });

  return (
    <>
      <StatusBar settings={settings} leftLabel="Woodfish" />
      <PageHeader title="Electronic Woodfish" subtitle="电子木鱼" />

      <div
        className="cm-body"
        style={{
          padding: 20,
          justifyContent: 'space-between',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div style={{ flex: 1, display: 'grid', placeItems: 'center', position: 'relative', width: '100%' }}>
          {knocking && (
            <div
              style={{
                position: 'absolute',
                top: 18,
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: '0.06em',
              }}
            >
              功德 +1
            </div>
          )}

          <button
            type="button"
            onClick={knock}
            aria-label="Knock wooden fish"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--ink)',
              cursor: 'pointer',
              padding: 12,
              transform: knocking ? 'scale(0.95)' : 'scale(1)',
              transition: 'transform 80ms ease',
            }}
          >
            <svg width="210" height="160" viewBox="0 0 210 160" fill="none">
              {/* Mallet */}
              <g
                style={{
                  transform: knocking ? 'rotate(-18deg)' : 'rotate(0deg)',
                  transformOrigin: '165px 25px',
                  transition: 'transform 80ms ease',
                }}
              >
                <line x1="168" y1="22" x2="108" y2="54" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                <circle cx="105" cy="56" r="10" fill="currentColor" />
              </g>
              {/* Woodfish body */}
              <path
                d="M42 96 C42 58, 86 44, 126 52 C164 60, 174 88, 170 112 C164 134, 134 140, 96 138 C58 136, 42 120, 42 96 Z"
                stroke="currentColor"
                strokeWidth="5"
                fill={knocking ? 'currentColor' : 'none'}
                fillOpacity={knocking ? 0.14 : 0}
              />
              {/* Sound slit & eye */}
              <path d="M56 104 Q102 112 138 102" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              <circle cx="139" cy="101" r="7" fill="currentColor" />
              {/* Cushion stand */}
              <rect x="64" y="140" width="84" height="10" rx="4" fill="currentColor" />
            </svg>
          </button>
        </div>

        <div
          style={{
            width: '86%',
            borderTop: '2px solid var(--ink)',
            paddingTop: 18,
            paddingBottom: 10,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.7 }}>
            Total Merit · 累计功德
          </div>
          <div style={{ fontSize: 48, fontWeight: 900, fontFamily: 'Georgia, serif', marginTop: 4 }}>
            {total.toLocaleString()}
          </div>
        </div>
      </div>

      <ButtonHints settings={settings} labels={['Back', '+1', '+1', '+1']} onPress={onButton} />
    </>
  );
};
