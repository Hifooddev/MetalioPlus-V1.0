import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { CrossPointSettings, LogicalButton } from '../types';
import { playFeedbackSound } from '../utils/sound';

interface ScreenVolumeContextValue {
  volumeOpen: boolean;
  toggleVolume: () => void;
  closeVolume: () => void;
}

export const ScreenVolumeContext = createContext<ScreenVolumeContextValue>({
  volumeOpen: false,
  toggleVolume: () => {},
  closeVolume: () => {},
});

const SpeakerIcon: React.FC<{ volume: number }> = ({ volume }) => (
  <svg width="14" height="12" viewBox="0 0 16 14" fill="none" aria-hidden="true">
    <path
      d="M1.5 5H4.3L7.8 2V12L4.3 9H1.5V5Z"
      fill="currentColor"
    />
    {volume === 0 ? (
      <path
        d="M10.5 4.5L14.5 9.5M14.5 4.5L10.5 9.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    ) : (
      <>
        <path
          d="M10.5 4.6C11.4 5.5 11.4 8.5 10.5 9.4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {volume >= 50 && (
          <path
            d="M12.8 2.8C14.5 4.7 14.5 9.3 12.8 11.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        )}
      </>
    )}
  </svg>
);

export const OnScreenVolumeOverlay: React.FC<{
  settings: CrossPointSettings;
  onUpdateSettings: (patch: Partial<CrossPointSettings>) => void;
}> = ({ settings, onUpdateSettings }) => {
  const { volumeOpen, closeVolume } = useContext(ScreenVolumeContext);
  const lastNonZeroRef = useRef<number>(settings.volumeLevel > 0 ? settings.volumeLevel : 60);

  const effectiveVol =
    settings.soundFeedback === 'off' ? 0 : (settings.volumeLevel ?? 60);

  useEffect(() => {
    if (effectiveVol > 0) lastNonZeroRef.current = effectiveVol;
  }, [effectiveVol]);

  if (!volumeOpen) return null;

  const isMetalio = settings.uiTheme === 'metalioplus';

  const applyVolume = (nextVol: number, playSample = true) => {
    const clamped = Math.min(100, Math.max(0, nextVol));
    const nextSound =
      clamped > 0 && settings.soundFeedback === 'off'
        ? 'medium'
        : settings.soundFeedback;
    onUpdateSettings({
      volumeLevel: clamped,
      soundFeedback: nextSound,
    });
    if (playSample && clamped > 0) {
      playFeedbackSound('tap', nextSound, clamped);
    }
  };

  const toggleMute = () => {
    if (effectiveVol > 0) {
      lastNonZeroRef.current = effectiveVol;
      onUpdateSettings({ volumeLevel: 0 });
    } else {
      applyVolume(lastNonZeroRef.current || 60);
    }
  };

  return (
    <>
      <div
        onClick={closeVolume}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 24,
        }}
      />
      <div
        className="ios-glass-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          top: 40,
          left: 12,
          right: 12,
          zIndex: 25,
          background: 'var(--paper)',
          border: '2px solid var(--ink)',
          borderRadius: isMetalio ? 18 : 0,
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 9,
          boxShadow: '0 12px 28px rgba(0,0,0,0.24)',
          fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 800 }}>
            <SpeakerIcon volume={effectiveVol} />
            <span>Volume</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: isMetalio ? 999 : 0,
                background: 'rgba(128,128,128,0.16)',
              }}
            >
              {effectiveVol === 0 ? 'Muted' : `${effectiveVol}%`}
            </span>
            <button
              type="button"
              onClick={closeVolume}
              style={{
                border: '1px solid currentColor',
                borderRadius: isMetalio ? 999 : 0,
                background: 'var(--ink)',
                color: 'var(--paper)',
                padding: '2px 9px',
                fontSize: 10.5,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Done
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            title={effectiveVol === 0 ? 'Unmute' : 'Mute'}
            onClick={toggleMute}
            style={{
              width: 30,
              height: 28,
              borderRadius: isMetalio ? 999 : 0,
              border: '1.5px solid var(--ink)',
              background: effectiveVol === 0 ? '#ff453a' : 'transparent',
              color: effectiveVol === 0 ? '#ffffff' : 'var(--ink)',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              padding: 0,
              flexShrink: 0,
            }}
          >
            <SpeakerIcon volume={effectiveVol} />
          </button>

          <button
            type="button"
            aria-label="Decrease volume"
            disabled={effectiveVol <= 0}
            onClick={() => applyVolume(effectiveVol - 10)}
            style={{
              width: 28,
              height: 28,
              borderRadius: isMetalio ? 999 : 0,
              border: '1.5px solid var(--ink)',
              background: 'transparent',
              color: 'var(--ink)',
              fontSize: 15,
              fontWeight: 900,
              display: 'grid',
              placeItems: 'center',
              cursor: effectiveVol <= 0 ? 'default' : 'pointer',
              opacity: effectiveVol <= 0 ? 0.35 : 1,
              padding: 0,
              flexShrink: 0,
            }}
          >
            −
          </button>

          <input
            type="range"
            aria-label="Screen volume slider"
            min={0}
            max={100}
            step={5}
            value={effectiveVol}
            onChange={(e) => applyVolume(Number(e.target.value), false)}
            style={{
              flex: 1,
              accentColor: isMetalio ? '#0a84ff' : 'var(--ink)',
              cursor: 'pointer',
              minWidth: 0,
            }}
          />

          <button
            type="button"
            aria-label="Increase volume"
            disabled={effectiveVol >= 100}
            onClick={() => applyVolume(effectiveVol + 10)}
            style={{
              width: 28,
              height: 28,
              borderRadius: isMetalio ? 999 : 0,
              border: '1.5px solid var(--ink)',
              background: 'var(--ink)',
              color: 'var(--paper)',
              fontSize: 15,
              fontWeight: 900,
              display: 'grid',
              placeItems: 'center',
              cursor: effectiveVol >= 100 ? 'default' : 'pointer',
              opacity: effectiveVol >= 100 ? 0.35 : 1,
              padding: 0,
              flexShrink: 0,
            }}
          >
            +
          </button>
        </div>
      </div>
    </>
  );
};

export const StatusBar: React.FC<{
  settings: CrossPointSettings;
  leftLabel?: string;
  inReader?: boolean;
}> = ({ settings, leftLabel = 'CrossMux', inReader = false }) => {
  const [timeStr, setTimeStr] = useState(() => formatTime());
  const { volumeOpen, toggleVolume } = useContext(ScreenVolumeContext);

  useEffect(() => {
    const id = window.setInterval(() => setTimeStr(formatTime()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const hideBattery =
    settings.hideBattery === 'always' || (settings.hideBattery === 'in-reader' && inReader);
  const isMetalio = settings.uiTheme === 'metalioplus';
  const effectiveVol =
    settings.soundFeedback === 'off' ? 0 : (settings.volumeLevel ?? 60);

  return (
    <div className="cm-statusbar">
      <span>{settings.statusBarClock === 'left' ? timeStr : leftLabel}</span>

      {settings.statusBarClock === 'left' && (
        <span className="cm-status-center">{leftLabel}</span>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          title="Adjust Volume"
          aria-label="Toggle on-screen volume control"
          onClick={(e) => {
            e.stopPropagation();
            toggleVolume();
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 3,
            border: '1px solid rgba(128,128,128,0.28)',
            borderRadius: isMetalio ? 999 : 0,
            background: volumeOpen ? 'var(--ink)' : 'rgba(128,128,128,0.1)',
            color: volumeOpen ? 'var(--paper)' : 'inherit',
            padding: '2px 6px',
            fontSize: 10.5,
            fontWeight: 700,
            cursor: 'pointer',
            lineHeight: 1,
          }}
        >
          <SpeakerIcon volume={effectiveVol} />
          <span>{effectiveVol}%</span>
        </button>

        {settings.wifiEnabled && settings.wifiSsid && (
          <span
            title={`Wi-Fi: ${settings.wifiSsid}`}
            style={{ display: 'inline-flex', alignItems: 'center' }}
          >
            <svg width="14" height="12" viewBox="0 0 16 12" fill="none" aria-hidden="true">
              <path
                d="M1.5 4.2C5.2 1 10.8 1 14.5 4.2"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M4.1 6.9C6.3 5 9.7 5 11.9 6.9"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx="8" cy="10" r="1.4" fill="currentColor" />
            </svg>
          </span>
        )}
        {!hideBattery && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ fontSize: 12 }}>86%</span>
            <span
              style={{
                width: 24,
                height: 12,
                borderRadius: isMetalio ? 4 : 0,
                border: '1.8px solid currentColor',
                padding: 1.5,
                display: 'inline-flex',
              }}
            >
              <span
                style={{
                  width: '82%',
                  height: '100%',
                  borderRadius: isMetalio ? 2 : 0,
                  background: isMetalio ? '#30d158' : 'currentColor',
                }}
              />
            </span>
          </span>
        )}
        {settings.statusBarClock !== 'left' && settings.statusBarClock !== 'hide' && (
          <span>{timeStr}</span>
        )}
      </div>
    </div>
  );
};

function formatTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
}> = ({ title, subtitle }) => (
  <div className="cm-header">
    <span className="cm-header-title">{title}</span>
    {subtitle && <span className="cm-header-sub">{subtitle}</span>}
  </div>
);

export const ButtonHints: React.FC<{
  settings: CrossPointSettings;
  labels: [string, string, string, string];
  onPress: (btn: LogicalButton) => void;
}> = ({ settings, labels, onPress }) => {
  const isMetalio = settings.uiTheme === 'metalioplus';
  const showHomeIndicator = isMetalio && settings.menuBarPosition === 'bottom';

  if (!settings.showButtonHints) {
    return showHomeIndicator ? (
      <div className="ios-home-indicator">
        <span />
      </div>
    ) : null;
  }

  const isSwapped = settings.frontButtonLayout === 'left-right-back-confirm';
  const ordered: Array<{ label: string; btn: LogicalButton }> = isSwapped
    ? [
        { label: labels[2], btn: 'Left' },
        { label: labels[3], btn: 'Right' },
        { label: labels[0], btn: 'Back' },
        { label: labels[1], btn: 'Confirm' },
      ]
    : [
        { label: labels[0], btn: 'Back' },
        { label: labels[1], btn: 'Confirm' },
        { label: labels[2], btn: 'Left' },
        { label: labels[3], btn: 'Right' },
      ];

  return (
    <>
      <nav className="cm-hints cm-menubar" aria-label="Device Menu Bar">
        {ordered.map((item, idx) => (
          <button
            key={idx}
            type="button"
            className="cm-hint-btn"
            onClick={() => item.label && onPress(item.btn)}
            disabled={!item.label}
            style={{ opacity: item.label ? 1 : 0.25 }}
          >
            {item.label || '·'}
          </button>
        ))}
      </nav>
      {showHomeIndicator && (
        <div className="ios-home-indicator">
          <span />
        </div>
      )}
    </>
  );
};
