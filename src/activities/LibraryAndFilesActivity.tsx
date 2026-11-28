import React, { useEffect, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../components/EInkChrome';
import { BookProgress, CrossPointSettings, LogicalButton, VirtualBook } from '../types';

interface LibraryAndFilesProps {
  mode: 'library' | 'files';
  settings: CrossPointSettings;
  books: VirtualBook[];
  progressMap: Record<string, BookProgress>;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onOpenBook: (bookId: string) => void;
  onDeleteBook: (bookId: string) => void;
  onGoTransfer: () => void;
  onBack: () => void;
}

export const LibraryAndFilesActivity: React.FC<LibraryAndFilesProps> = ({
  mode,
  settings,
  books,
  progressMap,
  lastButtonEvent,
  onButton,
  onOpenBook,
  onDeleteBook,
  onGoTransfer,
  onBack,
}) => {
  const [sortBy, setSortBy] = useState<'recent' | 'title'>('recent');
  const [selected, setSelected] = useState(0);

  const sortedBooks = React.useMemo(() => {
    const copy = [...books];
    if (sortBy === 'title') {
      copy.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      copy.sort((a, b) => {
        const ta = progressMap[a.id]?.lastReadAt ?? a.addedAt * 0.001;
        const tb = progressMap[b.id]?.lastReadAt ?? b.addedAt * 0.001;
        return tb - ta;
      });
    }
    return copy;
  }, [books, progressMap, sortBy]);

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;
    if (btn === 'Back') {
      onBack();
    } else if (btn === 'Up' || btn === 'Left') {
      setSelected((p) => (p - 1 + sortedBooks.length) % Math.max(1, sortedBooks.length));
    } else if (btn === 'Down' || btn === 'Right') {
      setSelected((p) => (p + 1) % Math.max(1, sortedBooks.length));
    } else if (btn === 'Confirm' && sortedBooks[selected]) {
      onOpenBook(sortedBooks[selected].id);
    }
  }, [lastButtonEvent, sortedBooks, selected, onBack, onOpenBook]);

  return (
    <>
      <StatusBar settings={settings} leftLabel={mode === 'library' ? 'Library' : 'SD /Books'} />
      <PageHeader
        title={mode === 'library' ? 'Library' : 'Browse Files'}
        subtitle={`${sortedBooks.length} items`}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 18px',
          borderBottom: '1px solid rgba(128,128,128,0.35)',
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        <button
          type="button"
          onClick={() => setSortBy((s) => (s === 'recent' ? 'title' : 'recent'))}
          style={{
            border: '1px solid var(--ink)',
            background: 'transparent',
            color: 'var(--ink)',
            padding: '3px 10px',
            cursor: 'pointer',
          }}
        >
          Sort: {sortBy === 'recent' ? 'Recent' : 'Title'}
        </button>
        <button
          type="button"
          onClick={onGoTransfer}
          style={{
            border: '1px solid var(--ink)',
            background: 'var(--ink)',
            color: 'var(--paper)',
            padding: '3px 10px',
            cursor: 'pointer',
          }}
        >
          + Upload EPUB / TXT
        </button>
      </div>

      <div className="cm-list">
        {sortedBooks.map((book, idx) => {
          const prog = progressMap[book.id];
          const displayName =
            mode === 'files'
              ? settings.showFileExtensions
                ? book.path.replace('/Books/', '')
                : book.path.replace('/Books/', '').replace(/\.[^.]+$/, '')
              : book.title;
          return (
            <div
              key={book.id}
              className="cm-row"
              data-selected={selected === idx}
              onClick={() => {
                setSelected(idx);
                onOpenBook(book.id);
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="cm-row-title" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName}
                </div>
                <div className="cm-row-sub">
                  {mode === 'library'
                    ? `${book.author} · ${book.chapters.length} ch`
                    : `${book.path} · ${book.chapters.length} ch`}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="cm-pill">
                  {prog ? `${prog.overallPercent}%` : book.format}
                </span>
                {!book.isBuiltIn && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteBook(book.id);
                    }}
                    style={{
                      border: '1px solid currentColor',
                      background: 'transparent',
                      color: 'inherit',
                      padding: '3px 7px',
                      fontSize: 11,
                      cursor: 'pointer',
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ButtonHints
        settings={settings}
        labels={['Back', 'Open', 'Up', 'Down']}
        onPress={onButton}
      />
    </>
  );
};
