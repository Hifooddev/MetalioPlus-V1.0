import React, { useEffect, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../../components/EInkChrome';
import { CrossPointSettings, LogicalButton } from '../../types';

interface MinesweeperAppProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBack: () => void;
}

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

const SIZE = 9;
const MINES = 10;

const NUMBER_COLORS: Record<number, string> = {
  1: '#0a84ff',
  2: '#30d158',
  3: '#ff453a',
  4: '#5e5ce6',
  5: '#bf5af2',
  6: '#64d2ff',
};

function buildBoard(): Cell[][] {
  const board: Cell[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({ mine: false, revealed: false, flagged: false, adj: 0 }))
  );
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    if (!board[r][c].mine) {
      board[r][c].mine = true;
      placed++;
    }
  }
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c].mine) continue;
      let cnt = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc].mine) cnt++;
        }
      }
      board[r][c].adj = cnt;
    }
  }
  return board;
}

export const MinesweeperApp: React.FC<MinesweeperAppProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onBack,
}) => {
  const [board, setBoard] = useState<Cell[][]>(() => buildBoard());
  const [cursor, setCursor] = useState<[number, number]>([4, 4]);
  const [flagMode, setFlagMode] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const toggleFlag = React.useCallback(
    (r: number, c: number) => {
      if (status !== 'playing') return;
      setBoard((prev) => {
        const next = prev.map((row) => row.map((cell) => ({ ...cell })));
        if (!next[r][c].revealed) {
          next[r][c].flagged = !next[r][c].flagged;
        }
        return next;
      });
    },
    [status]
  );

  const revealCell = React.useCallback(
    (r: number, c: number) => {
      if (status !== 'playing') return;
      if (flagMode) {
        toggleFlag(r, c);
        return;
      }
      setBoard((prev) => {
        const next = prev.map((row) => row.map((cell) => ({ ...cell })));
        const target = next[r][c];
        if (target.flagged || target.revealed) return prev;
        if (target.mine) {
          for (let i = 0; i < SIZE; i++) {
            for (let j = 0; j < SIZE; j++) {
              if (next[i][j].mine) next[i][j].revealed = true;
            }
          }
          setStatus('lost');
          return next;
        }

        const queue: Array<[number, number]> = [[r, c]];
        while (queue.length > 0) {
          const [cr, cc] = queue.shift()!;
          const cell = next[cr][cc];
          if (cell.revealed || cell.flagged) continue;
          cell.revealed = true;
          if (cell.adj === 0) {
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                const nr = cr + dr;
                const nc = cc + dc;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && !next[nr][nc].revealed) {
                  queue.push([nr, nc]);
                }
              }
            }
          }
        }

        let unrevealedSafe = 0;
        for (let i = 0; i < SIZE; i++) {
          for (let j = 0; j < SIZE; j++) {
            if (!next[i][j].mine && !next[i][j].revealed) unrevealedSafe++;
          }
        }
        if (unrevealedSafe === 0) setStatus('won');
        return next;
      });
    },
    [flagMode, status, toggleFlag]
  );

  const reset = () => {
    setBoard(buildBoard());
    setStatus('playing');
  };

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;
    if (btn === 'Back') onBack();
    else if (btn === 'Up') setCursor(([r, c]) => [(r - 1 + SIZE) % SIZE, c]);
    else if (btn === 'Down') setCursor(([r, c]) => [(r + 1) % SIZE, c]);
    else if (btn === 'Left') setCursor(([r, c]) => [r, (c - 1 + SIZE) % SIZE]);
    else if (btn === 'Right') setCursor(([r, c]) => [r, (c + 1) % SIZE]);
    else if (btn === 'Confirm') {
      if (status !== 'playing') reset();
      else revealCell(cursor[0], cursor[1]);
    }
  }, [lastButtonEvent, cursor, status, onBack, revealCell]);

  const flagCount = board.flat().filter((c) => c.flagged).length;
  const isMetalio = settings.uiTheme === 'metalioplus';

  return (
    <>
      <StatusBar settings={settings} leftLabel="Minesweeper" />
      <PageHeader title="Minesweeper" subtitle={`Mines left: ${MINES - flagCount}`} />

      <div className="cm-body" style={{ padding: 14, justifyContent: 'space-between', alignItems: 'center' }}>
        <div
          className={isMetalio ? 'ios-glass-card' : undefined}
          style={{
            width: '100%',
            padding: '8px 12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            onClick={() => setFlagMode((m) => !m)}
            style={{
              border: '1.5px solid currentColor',
              borderRadius: isMetalio ? 999 : 0,
              background: flagMode ? '#ff453a' : 'transparent',
              color: flagMode ? '#ffffff' : 'var(--ink)',
              padding: '4px 12px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {flagMode ? '⚑ FLAG' : '⛏ DIG'}
          </button>
          <span
            style={{
              fontWeight: 800,
              fontSize: 13,
              color: status === 'won' ? '#30d158' : status === 'lost' ? '#ff453a' : 'var(--ink)',
            }}
          >
            {status === 'won' ? 'VICTORY!' : status === 'lost' ? 'BOOM! TRY AGAIN' : '9×9 Classic'}
          </span>
          <button
            type="button"
            onClick={reset}
            style={{
              border: '1.5px solid currentColor',
              borderRadius: isMetalio ? 999 : 0,
              background: 'transparent',
              color: 'var(--ink)',
              padding: '4px 12px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            New Game
          </button>
        </div>

        <div
          className={isMetalio ? 'ios-glass-card' : undefined}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${SIZE}, 1fr)`,
            gap: isMetalio ? 3 : 0,
            padding: isMetalio ? 8 : 0,
            width: '100%',
            maxWidth: 348,
            aspectRatio: '1 / 1',
            border: isMetalio ? undefined : '2px solid var(--ink)',
          }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isCursor = cursor[0] === r && cursor[1] === c;
              const label = cell.revealed
                ? cell.mine
                  ? '✸'
                  : cell.adj > 0
                  ? String(cell.adj)
                  : ''
                : cell.flagged
                ? '⚑'
                : '';
              const numColor =
                isMetalio && cell.revealed && !cell.mine && cell.adj > 0
                  ? NUMBER_COLORS[cell.adj] || 'var(--ink)'
                  : undefined;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setCursor([r, c]);
                    toggleFlag(r, c);
                  }}
                  onClick={() => {
                    setCursor([r, c]);
                    revealCell(r, c);
                  }}
                  style={{
                    borderRadius: isMetalio ? 8 : 0,
                    border: isCursor
                      ? '2px solid #0a84ff'
                      : '1px solid rgba(128,128,128,0.28)',
                    background: cell.revealed
                      ? cell.mine
                        ? 'rgba(255,69,58,0.24)'
                        : 'rgba(128,128,128,0.08)'
                      : cell.flagged
                      ? 'rgba(255,159,10,0.28)'
                      : isCursor
                      ? '#0a84ff'
                      : 'rgba(128,128,128,0.24)',
                    color: numColor || (!cell.revealed && isCursor ? '#ffffff' : 'var(--ink)'),
                    fontWeight: 800,
                    fontSize: 15,
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  {label}
                </button>
              );
            })
          )}
        </div>

        <div style={{ fontSize: 11, opacity: 0.78, textAlign: 'center' }}>
          Click to dig · Right-click (or toggle ⚑ FLAG) to place flag · Arrows + OK supported.
        </div>
      </div>

      <ButtonHints settings={settings} labels={['Back', flagMode ? 'Flag' : 'Dig', 'Left', 'Right']} onPress={onButton} />
    </>
  );
};
