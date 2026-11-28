import React, { useEffect, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../../components/EInkChrome';
import { CrossPointSettings, LogicalButton } from '../../types';

interface CalculatorAppProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBack: () => void;
}

const KEYS = [
  'C', '±', '%', '÷',
  '7', '8', '9', '×',
  '4', '5', '6', '−',
  '1', '2', '3', '+',
  '0', '.', '⌫', '=',
];

export const CalculatorApp: React.FC<CalculatorAppProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onBack,
}) => {
  const [display, setDisplay] = useState('0');
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(false);
  const [cursor, setCursor] = useState(0);

  const compute = (a: number, b: number, operator: string): number => {
    switch (operator) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? 0 : a / b;
      default: return b;
    }
  };

  const pressKey = React.useCallback(
    (k: string) => {
      if (k === 'C') {
        setDisplay('0');
        setAcc(null);
        setOp(null);
        setResetNext(false);
        return;
      }
      if (k === '⌫') {
        setDisplay((d) => (d.length <= 1 ? '0' : d.slice(0, -1)));
        return;
      }
      if (k === '±') {
        setDisplay((d) => (d === '0' ? '0' : d.startsWith('-') ? d.slice(1) : `-${d}`));
        return;
      }
      if (k === '%') {
        setDisplay((d) => String(parseFloat(d) / 100));
        return;
      }
      if (['+', '−', '×', '÷'].includes(k)) {
        const cur = parseFloat(display);
        if (acc !== null && op && !resetNext) {
          const res = compute(acc, cur, op);
          setAcc(res);
          setDisplay(String(Number(res.toPrecision(10))));
        } else {
          setAcc(cur);
        }
        setOp(k);
        setResetNext(true);
        return;
      }
      if (k === '=') {
        if (acc !== null && op) {
          const res = compute(acc, parseFloat(display), op);
          setDisplay(String(Number(res.toPrecision(10))));
          setAcc(null);
          setOp(null);
          setResetNext(true);
        }
        return;
      }
      if (k === '.') {
        if (resetNext) {
          setDisplay('0.');
          setResetNext(false);
        } else if (!display.includes('.')) {
          setDisplay((d) => `${d}.`);
        }
        return;
      }
      // digit
      if (resetNext || display === '0') {
        setDisplay(k);
        setResetNext(false);
      } else if (display.length < 12) {
        setDisplay((d) => `${d}${k}`);
      }
    },
    [acc, op, display, resetNext]
  );

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;
    if (btn === 'Back') onBack();
    else if (btn === 'Left') setCursor((c) => (c + 19) % 20);
    else if (btn === 'Right') setCursor((c) => (c + 1) % 20);
    else if (btn === 'Up') setCursor((c) => (c + 16) % 20);
    else if (btn === 'Down') setCursor((c) => (c + 4) % 20);
    else if (btn === 'Confirm') pressKey(KEYS[cursor]);
  }, [lastButtonEvent, cursor, onBack, pressKey]);

  return (
    <>
      <StatusBar settings={settings} leftLabel="Calculator" />
      <PageHeader title="Calculator" subtitle={op ? `Op ${op}` : 'Ready'} />

      <div className="cm-body" style={{ padding: 18, justifyContent: 'space-between', gap: 14 }}>
        <div
          style={{
            border: '3px solid var(--ink)',
            padding: '18px 16px',
            textAlign: 'right',
            fontFamily: 'ui-monospace, monospace',
            fontSize: 38,
            fontWeight: 900,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {display}
        </div>

        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {KEYS.map((k, idx) => {
            const isSel = cursor === idx;
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setCursor(idx);
                  pressKey(k);
                }}
                style={{
                  border: '2px solid var(--ink)',
                  background: isSel ? 'var(--ink)' : 'transparent',
                  color: isSel ? 'var(--paper)' : 'var(--ink)',
                  fontSize: 22,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>

      <ButtonHints settings={settings} labels={['Back', 'Press', 'Prev', 'Next']} onPress={onButton} />
    </>
  );
};
