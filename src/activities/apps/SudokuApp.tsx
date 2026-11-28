import React, { useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../../components/EInkChrome';
import { CrossPointSettings, LogicalButton } from '../../types';
import { useButtonEvent } from '../../utils/useButtonEvent';

interface SudokuAppProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBack: () => void;
}

const BASE_SOLUTION = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

function generatePuzzle(): { puzzle: number[][]; fixed: boolean[][]; solution: number[][] } {
  const map = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  const solution = BASE_SOLUTION.map((row) => row.map((v) => map[v - 1]));
  const puzzle = solution.map((row) => [...row]);
  const fixed = solution.map((row) => row.map(() => true));

  let holes = 40;
  while (holes > 0) {
    const r = Math.floor(Math.random() * 9);
    const c = Math.floor(Math.random() * 9);
    if (puzzle[r][c] !== 0) {
      puzzle[r][c] = 0;
      fixed[r][c] = false;
      holes--;
    }
  }
  return { puzzle, fixed, solution };
}

export const SudokuApp: React.FC<SudokuAppProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onBack,
}) => {
  const [state, setState] = useState(() => generatePuzzle());
  const [board, setBoard] = useState<number[][]>(() => state.puzzle.map((r) => [...r]));
  const [cursor, setCursor] = useState<[number, number]>([0, 0]);

  const setCellValue = (val: number) => {
    const [r, c] = cursor;
    if (state.fixed[r][c]) return;
    setBoard((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = val;
      return next;
    });
  };

  const newPuzzle = () => {
    const g = generatePuzzle();
    setState(g);
    setBoard(g.puzzle.map((r) => [...r]));
  };

  useButtonEvent(lastButtonEvent, (btn) => {
    if (btn === 'Back') onBack();
    else if (btn === 'Up') setCursor(([r, c]) => [(r + 8) % 9, c]);
    else if (btn === 'Down') setCursor(([r, c]) => [(r + 1) % 9, c]);
    else if (btn === 'Left') setCursor(([r, c]) => [r, (c + 8) % 9]);
    else if (btn === 'Right') setCursor(([r, c]) => [r, (c + 1) % 9]);
    else if (btn === 'Confirm') {
      const [r, c] = cursor;
      if (!state.fixed[r][c]) {
        setCellValue((board[r][c] + 1) % 10);
      }
    }
  });

  const solved = board.every((row, r) => row.every((v, c) => v === state.solution[r][c]));

  return (
    <>
      <StatusBar settings={settings} leftLabel="Sudoku" />
      <PageHeader title="Sudoku" subtitle={solved ? 'SOLVED!' : '9×9 Classic'} />

      <div className="cm-body" style={{ padding: 14, justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, fontWeight: 800 }}>
            {solved ? 'Puzzle Complete!' : 'Tap cell & choose digit'}
          </span>
          <button
            type="button"
            onClick={newPuzzle}
            style={{
              border: '2px solid var(--ink)',
              background: 'transparent',
              color: 'var(--ink)',
              padding: '3px 10px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            New Puzzle
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(9, 1fr)',
            width: '100%',
            maxWidth: 330,
            aspectRatio: '1 / 1',
            border: '2px solid var(--ink)',
          }}
        >
          {board.map((row, r) =>
            row.map((val, c) => {
              const isCursor = cursor[0] === r && cursor[1] === c;
              const isFixed = state.fixed[r][c];
              const isWrong = val !== 0 && !isFixed && val !== state.solution[r][c];
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => setCursor([r, c])}
                  style={{
                    borderTop: r % 3 === 0 ? '2px solid var(--ink)' : '1px solid rgba(128,128,128,0.4)',
                    borderLeft: c % 3 === 0 ? '2px solid var(--ink)' : '1px solid rgba(128,128,128,0.4)',
                    borderRight: 'none',
                    borderBottom: 'none',
                    background: isCursor ? 'var(--ink)' : 'transparent',
                    color: isCursor ? 'var(--paper)' : 'var(--ink)',
                    fontWeight: isFixed ? 900 : 500,
                    textDecoration: isWrong ? 'underline wavy' : 'none',
                    fontSize: 16,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  {val > 0 ? val : ''}
                </button>
              );
            })
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 4, width: '100%', maxWidth: 350 }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setCellValue(n)}
              style={{
                border: '2px solid var(--ink)',
                background: 'transparent',
                color: 'var(--ink)',
                padding: '6px 0',
                fontWeight: 800,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              {n === 0 ? '×' : n}
            </button>
          ))}
        </div>
      </div>

      <ButtonHints settings={settings} labels={['Back', 'Cycle #', 'Left', 'Right']} onPress={onButton} />
    </>
  );
};
