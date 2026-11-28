import React, { useEffect, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../../components/EInkChrome';
import { CrossPointSettings, LogicalButton } from '../../types';

interface UglyAvatarAppProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBack: () => void;
}

interface AvatarParams {
  seed: number;
  wobble: number;
  eyeOffset: number;
  eyeSizeL: number;
  eyeSizeR: number;
  noseAngle: number;
  mouthCurve: number;
  hairCount: number;
  browTilt: number;
}

function makeAvatar(seed: number): AvatarParams {
  const rng = (n: number) => {
    const x = Math.sin(seed * 91.7 + n * 17.3) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    seed,
    wobble: (rng(1) - 0.5) * 28,
    eyeOffset: 24 + rng(2) * 14,
    eyeSizeL: 7 + rng(3) * 8,
    eyeSizeR: 7 + rng(4) * 8,
    noseAngle: (rng(5) - 0.5) * 26,
    mouthCurve: (rng(6) - 0.45) * 42,
    hairCount: 5 + Math.floor(rng(7) * 9),
    browTilt: (rng(8) - 0.5) * 18,
  };
}

export const UglyAvatarApp: React.FC<UglyAvatarAppProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onBack,
}) => {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 99999));

  const regenerate = React.useCallback(() => {
    setSeed(Math.floor(Math.random() * 99999));
  }, []);

  useEffect(() => {
    if (!lastButtonEvent) return;
    if (lastButtonEvent.btn === 'Back') onBack();
    else if (
      lastButtonEvent.btn === 'Confirm' ||
      lastButtonEvent.btn === 'Left' ||
      lastButtonEvent.btn === 'Right'
    ) {
      regenerate();
    }
  }, [lastButtonEvent, onBack, regenerate]);

  const av = makeAvatar(seed);

  return (
    <>
      <StatusBar settings={settings} leftLabel="Ugly Avatar" />
      <PageHeader title="Ugly Avatar" subtitle={`#${seed}`} />

      <div
        className="cm-body"
        style={{ padding: 20, justifyContent: 'space-between', alignItems: 'center', textAlign: 'center' }}
      >
        <div
          onClick={regenerate}
          style={{
            flex: 1,
            display: 'grid',
            placeItems: 'center',
            width: '100%',
            cursor: 'pointer',
          }}
        >
          <svg
            width="280"
            height="280"
            viewBox="0 0 240 240"
            fill="none"
            style={{ border: '2px solid var(--ink)', color: 'var(--ink)' }}
          >
            {/* Face outline */}
            <path
              d={`M60 ${72 + av.wobble * 0.2} C54 140, 72 194, 120 198 C168 194, 188 138, 178 ${74 - av.wobble * 0.2} C170 42, 70 40, 60 ${72 + av.wobble * 0.2} Z`}
              stroke="currentColor"
              strokeWidth="4"
            />
            {/* Hair strands */}
            {Array.from({ length: av.hairCount }).map((_, i) => {
              const hx = 68 + (i * 104) / Math.max(1, av.hairCount - 1);
              const hy = 46 - Math.sin(i * 1.4 + seed) * 18;
              return (
                <path
                  key={i}
                  d={`M${hx} 54 Q${hx + (i % 2 === 0 ? -10 : 12)} ${hy} ${hx + (i % 2 === 0 ? 6 : -8)} ${hy - 12}`}
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              );
            })}
            {/* Eyebrows */}
            <line
              x1={120 - av.eyeOffset - 14}
              y1={92 + av.browTilt * 0.4}
              x2={120 - av.eyeOffset + 12}
              y2={92 - av.browTilt * 0.4}
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1={120 + av.eyeOffset - 12}
              y1={92 - av.browTilt * 0.4}
              x2={120 + av.eyeOffset + 14}
              y2={92 + av.browTilt * 0.4}
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Eyes */}
            <circle cx={120 - av.eyeOffset} cy={110} r={av.eyeSizeL} stroke="currentColor" strokeWidth="3" />
            <circle cx={120 - av.eyeOffset + 2} cy={110} r={3} fill="currentColor" />
            <circle cx={120 + av.eyeOffset} cy={110} r={av.eyeSizeR} stroke="currentColor" strokeWidth="3" />
            <circle cx={120 + av.eyeOffset - 2} cy={110} r={3} fill="currentColor" />
            {/* Nose */}
            <path
              d={`M120 112 L${120 + av.noseAngle} 140 L114 142`}
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Mouth */}
            <path
              d={`M90 162 Q120 ${162 + av.mouthCurve} 150 160`}
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <button
          type="button"
          onClick={regenerate}
          style={{
            border: '2px solid var(--ink)',
            background: 'var(--ink)',
            color: 'var(--paper)',
            padding: '10px 22px',
            fontWeight: 800,
            fontSize: 13,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            cursor: 'pointer',
          }}
        >
          Generate New Avatar
        </button>
      </div>

      <ButtonHints settings={settings} labels={['Back', 'New', 'New', 'New']} onPress={onButton} />
    </>
  );
};
