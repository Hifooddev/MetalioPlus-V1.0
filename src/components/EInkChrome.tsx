import React, { useEffect, useState } from 'react';
import { CrossPointSettings, LogicalButton } from '../types';

export const StatusBar: React.FC<{
  settings: CrossPointSettings;
  leftLabel?: string;
  inReader?: boolean;
}> = ({ settings, leftLabel = 'CrossMux', inReader = false }) => {
  const [timeStr, setTimeStr] = useState(() => formatTime());

  useEffect(() => {
    const id = window.setInterval(() => setTimeStr(formatTime()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const hideBattery =
    settings.hideBattery === 'always' || (settings.hideBattery === 'in-reader' && inReader);
  const isMetalio = settings.uiTheme === 'metalioplus';

  return (
    <div className="cm-statusbar">
      <span>{settings.statusBarClock === 'left' ? timeStr : leftLabel}</span>

      {settings.statusBarClock === 'left' && (
        <span className="cm-status-center">{leftLabel}</span>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
