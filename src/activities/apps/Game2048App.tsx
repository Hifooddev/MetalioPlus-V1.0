import React, { useEffect, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../../components/EInkChrome';
import { CrossPointSettings, LogicalButton } from '../../types';
import { loadBest2048, saveBest2048 } from '../../utils/storage';

interface Game2048AppProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBack: () => void;
}

type Grid = number[][];

function createEmptyGrid(): Grid {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function spawnTile(grid: Grid): Grid {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = grid.map((row) => [...row]);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function initBoard(): Grid {
  return spawnTile(spawnTile(createEmptyGrid()));
}

function slideLine(line: number[]): { result: number[]; delta: number; moved: boolean } {
  const nonZero = line.filter((x) => x !== 0);
  const merged: number[] = [];
  let delta = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      merged.push(val);
      delta += val;
      i++;
    } else {
      merged.push(nonZero[i]);
    }
  }
  while (merged.length < 4) merged.push(0);
  const moved = merged.some((v, idx) => v !== line[idx]);
  return { result: merged, delta, moved };
}

function moveGrid(grid: Grid, dir: 'Up' | 'Down' | 'Left' | 'Right'): { grid: Grid; delta: number; moved: boolean } {
  let moved = false;
  let totalDelta = 0;
  const next = createEmptyGrid();

  for (let i = 0; i < 4; i++) {
    let line: number[];
    if (dir === 'Left') line = [...grid[i]];
    else if (dir === 'Right') line = [...grid[i]].reverse();
    else if (dir === 'Up') line = [grid[0][i], grid[1][i], grid[2][i], grid[3][i]];
    else line = [grid[3][i], grid[2][i], grid[1][i], grid[0][i]];

    const { result, delta, moved: lineMoved } = slideLine(line);
    if (lineMoved) moved = true;
    totalDelta += delta;

    for (let j = 0; j < 4; j++) {
      if (dir === 'Left') next[i][j] = result[j];
      else if (dir === 'Right') next[i][3 - j] = result[j];
      else if (dir === 'Up') next[j][i] = result[j];
      else next[3 - j][i] = result[j];
    }
  }

  return { grid: moved ? spawnTile(next) : grid, delta: totalDelta, moved };
}

function isGameOver(grid: Grid): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) return false;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return false;
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return false;
    }
  }
  return true;
}

export const Game2048App: React.FC<Game2048AppProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onBack,
}) => {
  const [grid, setGrid] = useState<Grid>(() => initBoard());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadBest2048());

  const applyMove = React.useCallback(
    (dir: 'Up' | 'Down' | 'Left' | 'Right') => {
      setGrid((prev) => {
        const res = moveGrid(prev, dir);
        if (!res.moved) return prev;
        setScore((s) => {
          const nextScore = s + res.delta;
          if (nextScore > best) {
            setBest(nextScore);
            saveBest2048(nextScore);
          }
          return nextScore;
        });
        return res.grid;
      });
    },
    [best]
  );

  const resetGame = () => {
    setGrid(initBoard());
    setScore(0);
  };

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;
    if (btn === 'Back') onBack();
    else if (btn === 'Confirm') resetGame();
    else if (btn === 'Up' || btn === 'Down' || btn === 'Left' || btn === 'Right') {
      applyMove(btn);
    }
  }, [lastButtonEvent, onBack, applyMove]);

  const stuck = isGameOver(grid);

  return (
    <>
      <StatusBar settings={settings} leftLabel="2048" />
      <PageHeader title="2048" subtitle={`Best ${best}`} />

      <div className="cm-body" style={{ padding: 18, justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 16, fontWeight: 800 }}>Score: {score}</div>
          <button
            type="button"
            onClick={resetGame}
            style={{
              border: '2px solid var(--ink)',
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
          style={{
            width: '100%',
            maxWidth: 340,
            aspectRatio: '1 / 1',
            border: '3px solid var(--ink)',
            padding: 8,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 8,
            position: 'relative',
          }}
        >
          {grid.flat().map((val, idx) => {
            const filled = val >= 16;
            return (
              <div
                key={idx}
                style={{
                  border: '2px solid var(--ink)',
                  background: filled ? 'var(--ink)' : 'transparent',
                  color: filled ? 'var(--paper)' : 'var(--ink)',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: val >= 1024 ? 18 : val >= 128 ? 22 : 26,
                  fontWeight: 900,
                }}
              >
                {val > 0 ? val : ''}
              </div>
            );
          })}

          {stuck && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'var(--paper)',
                opacity: 0.94,
                display: 'grid',
                placeItems: 'center',
                fontWeight: 900,
                fontSize: 22,
              }}
            >
              GAME OVER · Press OK
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {(['Left', 'Up', 'Down', 'Right'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => applyMove(d)}
              style={{
                border: '2px solid var(--ink)',
                background: 'transparent',
                color: 'var(--ink)',
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <ButtonHints settings={settings} labels={['Back', 'Restart', 'Left', 'Right']} onPress={onButton} />
    </>
  );
};
