import React, { useMemo, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../components/EInkChrome';
import {
  BookProgress,
  CrossPointSettings,
  LibraryViewMode,
  LogicalButton,
  VirtualBook,
} from '../types';
import { useButtonEvent } from '../utils/useButtonEvent';

interface LibraryAndFilesProps {
  mode: 'library' | 'files';
  settings: CrossPointSettings;
  books: VirtualBook[];
  progressMap: Record<string, BookProgress>;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onUpdateSettings: (patch: Partial<CrossPointSettings>) => void;
  onOpenBook: (bookId: string) => void;
  onDeleteBook: (bookId: string) => void;
  onGoTransfer: () => void;
  onBack: () => void;
}

const VIEW_MODES: Array<{ id: LibraryViewMode; label: string; icon: string }> = [
  { id: 'list', label: 'List', icon: '☰' },
  { id: 'title', label: 'Title', icon: '≡' },
  { id: 'small', label: 'Small', icon: '⊞' },
  { id: 'large', label: 'Large', icon: '◫' },
];

const COVER_PALETTES = [
  'linear-gradient(145deg, #1d3557, #457b9d)',
  'linear-gradient(145deg, #4a2c40, #9b4dca)',
  'linear-gradient(145deg, #2b4c3b, #4f8a68)',
  'linear-gradient(145deg, #6b3410, #c96a2b)',
  'linear-gradient(145deg, #2c2f3f, #5a627a)',
];

function coverPaletteFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return COVER_PALETTES[hash % COVER_PALETTES.length];
}

export const LibraryAndFilesActivity: React.FC<LibraryAndFilesProps> = ({
  mode,
  settings,
  books,
  progressMap,
  lastButtonEvent,
  onButton,
  onUpdateSettings,
  onOpenBook,
  onDeleteBook,
  onGoTransfer,
  onBack,
}) => {
  const [sortBy, setSortBy] = useState<'recent' | 'title'>('recent');
  const [selected, setSelected] = useState(0);
  const viewMode: LibraryViewMode = settings.libraryViewMode || 'list';
  const isMetalio = settings.uiTheme === 'metalioplus';

  const sortedBooks = useMemo(() => {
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

  useButtonEvent(lastButtonEvent, (btn) => {
    if (btn === 'Back') {
      onBack();
    } else if (btn === 'Up' || btn === 'Left') {
      setSelected((p) => (p - 1 + sortedBooks.length) % Math.max(1, sortedBooks.length));
    } else if (btn === 'Down' || btn === 'Right') {
      setSelected((p) => (p + 1) % Math.max(1, sortedBooks.length));
    } else if (btn === 'Confirm' && sortedBooks[selected]) {
      onOpenBook(sortedBooks[selected].id);
    }
  });

  const displayTitleFor = (book: VirtualBook) =>
    mode === 'files'
      ? settings.showFileExtensions
        ? book.path.replace('/Books/', '')
        : book.path.replace('/Books/', '').replace(/\.[^.]+$/, '')
      : book.title;

  const renderCover = (book: VirtualBook, size: 'thumb' | 'small' | 'large') => {
    const radius = isMetalio ? (size === 'thumb' ? 7 : size === 'small' ? 12 : 14) : 0;
    if (book.coverImage) {
      return (
        <img
          src={book.coverImage}
          alt={book.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: radius,
            display: 'block',
            filter: isMetalio ? 'none' : 'grayscale(100%) contrast(1.15)',
          }}
        />
      );
    }
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: radius,
          background: isMetalio ? coverPaletteFor(book.id) : 'rgba(128,128,128,0.16)',
          color: isMetalio ? '#ffffff' : 'var(--ink)',
          border: isMetalio ? '1px solid rgba(255,255,255,0.2)' : '1.5px solid var(--ink)',
          padding: size === 'thumb' ? 4 : size === 'small' ? 7 : 12,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          textAlign: 'left',
          overflow: 'hidden',
        }}
      >
        <span
          style={{
            fontSize: size === 'thumb' ? 7 : size === 'small' ? 8.5 : 10,
            fontWeight: 800,
            letterSpacing: '0.08em',
            opacity: 0.8,
          }}
        >
          {book.format}
        </span>
        {size !== 'thumb' && (
          <span
            style={{
              fontSize: size === 'small' ? 10 : 13,
              fontWeight: 800,
              lineHeight: 1.2,
              display: '-webkit-box',
              WebkitLineClamp: size === 'small' ? 3 : 4,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {book.title}
          </span>
        )}
      </div>
    );
  };

  return (
    <>
      <StatusBar settings={settings} leftLabel={mode === 'library' ? 'Library' : 'SD /Books'} />
      <PageHeader
        title={mode === 'library' ? 'Library' : 'Browse Files'}
        subtitle={`${sortedBooks.length} items`}
      />

      {/* Sort, View Mode Drop-down (List / Title / Small Icon / Large Icon) & Upload */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          padding: '8px 14px',
          borderBottom: '1px solid rgba(128,128,128,0.25)',
          fontSize: 11.5,
          fontWeight: 700,
          flexShrink: 0,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            onClick={() => setSortBy((s) => (s === 'recent' ? 'title' : 'recent'))}
            style={{
              border: '1px solid rgba(128,128,128,0.4)',
              borderRadius: isMetalio ? 999 : 0,
              background: 'transparent',
              color: 'var(--ink)',
              padding: '4px 10px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Sort: {sortBy === 'recent' ? 'Recent' : 'Title'}
          </button>

          <select
            aria-label="Library view mode"
            value={viewMode}
            onChange={(e) =>
              onUpdateSettings({ libraryViewMode: e.target.value as LibraryViewMode })
            }
            style={{
              border: '1px solid rgba(128,128,128,0.45)',
              borderRadius: isMetalio ? 999 : 0,
              background: settings.screenInverted ? '#1b1f29' : '#f4f6fb',
              color: 'var(--ink)',
              padding: '4px 10px',
              fontSize: 11.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {VIEW_MODES.map((vm) => (
              <option
                key={vm.id}
                value={vm.id}
                style={{
                  background: settings.screenInverted ? '#1b1f29' : '#ffffff',
                  color: settings.screenInverted ? '#f4f6fb' : '#111318',
                }}
              >
                {vm.icon} {vm.id === 'small' ? 'Small Icon' : vm.id === 'large' ? 'Large Icon' : vm.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onGoTransfer}
          style={{
            border: '1px solid var(--ink)',
            borderRadius: isMetalio ? 999 : 0,
            background: 'var(--ink)',
            color: 'var(--paper)',
            padding: '4px 10px',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          + Upload
        </button>
      </div>

      {/* List View */}
      {viewMode === 'list' && (
        <div className="cm-list">
          {sortedBooks.map((book, idx) => {
            const prog = progressMap[book.id];
            const displayName = displayTitleFor(book);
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0, flex: 1 }}>
                  <div style={{ width: 34, height: 48, flexShrink: 0 }}>
                    {renderCover(book, 'thumb')}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      className="cm-row-title"
                      style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {displayName}
                    </div>
                    <div className="cm-row-sub">
                      {mode === 'library'
                        ? `${book.author} · ${book.chapters.length} ch`
                        : `${book.path} · ${book.chapters.length} ch`}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="cm-pill">{prog ? `${prog.overallPercent}%` : book.format}</span>
                  {!book.isBuiltIn && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteBook(book.id);
                      }}
                      style={{
                        border: '1px solid currentColor',
                        borderRadius: isMetalio ? 999 : 0,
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
      )}

      {/* Title-Only Compact View */}
      {viewMode === 'title' && (
        <div className="cm-list" style={{ gap: 4 }}>
          {sortedBooks.map((book, idx) => {
            const prog = progressMap[book.id];
            const displayName = displayTitleFor(book);
            return (
              <div
                key={book.id}
                className="cm-row"
                data-selected={selected === idx}
                onClick={() => {
                  setSelected(idx);
                  onOpenBook(book.id);
                }}
                style={{ padding: '8px 12px' }}
              >
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: 700,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    minWidth: 0,
                    flex: 1,
                  }}
                >
                  {displayName}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.78 }}>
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
                        borderRadius: isMetalio ? 999 : 0,
                        background: 'transparent',
                        color: 'inherit',
                        padding: '1px 6px',
                        fontSize: 10.5,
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
      )}

      {/* Small Icon 3-Column Grid View */}
      {viewMode === 'small' && (
        <div
          className="cm-body"
          style={{
            padding: 12,
            overflowY: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            alignContent: 'start',
          }}
        >
          {sortedBooks.map((book, idx) => {
            const prog = progressMap[book.id];
            const isSel = selected === idx;
            const displayName = displayTitleFor(book);
            return (
              <div
                key={book.id}
                className={isMetalio ? 'ios-glass-card' : undefined}
                onClick={() => {
                  setSelected(idx);
                  onOpenBook(book.id);
                }}
                style={{
                  position: 'relative',
                  padding: 7,
                  borderRadius: isMetalio ? 16 : 0,
                  border: isSel
                    ? `2px solid ${isMetalio ? '#0a84ff' : 'var(--ink)'}`
                    : isMetalio
                    ? undefined
                    : '1.5px solid rgba(128,128,128,0.45)',
                  background: isSel
                    ? isMetalio
                      ? 'rgba(10, 132, 255, 0.14)'
                      : 'var(--ink)'
                    : undefined,
                  color: !isMetalio && isSel ? 'var(--paper)' : 'var(--ink)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <div style={{ width: '100%', aspectRatio: '3 / 4', position: 'relative' }}>
                  {renderCover(book, 'small')}
                  <span
                    style={{
                      position: 'absolute',
                      right: 4,
                      bottom: 4,
                      padding: '2px 5px',
                      borderRadius: isMetalio ? 999 : 0,
                      background: 'rgba(12,14,19,0.78)',
                      color: '#ffffff',
                      fontSize: 9.5,
                      fontWeight: 800,
                    }}
                  >
                    {prog ? `${prog.overallPercent}%` : book.format}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    lineHeight: 1.2,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textAlign: 'center',
                  }}
                >
                  {displayName}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Large Icon 2-Column Grid View */}
      {viewMode === 'large' && (
        <div
          className="cm-body"
          style={{
            padding: 14,
            overflowY: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 12,
            alignContent: 'start',
          }}
        >
          {sortedBooks.map((book, idx) => {
            const prog = progressMap[book.id];
            const isSel = selected === idx;
            const displayName = displayTitleFor(book);
            const pct = prog?.overallPercent ?? 0;
            return (
              <div
                key={book.id}
                className={isMetalio ? 'ios-glass-card' : undefined}
                onClick={() => {
                  setSelected(idx);
                  onOpenBook(book.id);
                }}
                style={{
                  position: 'relative',
                  padding: 10,
                  borderRadius: isMetalio ? 20 : 0,
                  border: isSel
                    ? `2px solid ${isMetalio ? '#0a84ff' : 'var(--ink)'}`
                    : isMetalio
                    ? undefined
                    : '2px solid rgba(128,128,128,0.45)',
                  background: isSel
                    ? isMetalio
                      ? 'rgba(10, 132, 255, 0.14)'
                      : 'var(--ink)'
                    : undefined,
                  color: !isMetalio && isSel ? 'var(--paper)' : 'var(--ink)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  cursor: 'pointer',
                }}
              >
                <div style={{ width: '100%', aspectRatio: '3 / 4', position: 'relative' }}>
                  {renderCover(book, 'large')}
                  {!book.isBuiltIn && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteBook(book.id);
                      }}
                      style={{
                        position: 'absolute',
                        top: 6,
                        right: 6,
                        width: 22,
                        height: 22,
                        border: 'none',
                        borderRadius: isMetalio ? '50%' : 0,
                        background: 'rgba(12,14,19,0.75)',
                        color: '#ffffff',
                        fontSize: 12,
                        fontWeight: 800,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 800,
                      lineHeight: 1.22,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {displayName}
                  </div>
                  <div
                    style={{
                      fontSize: 10.5,
                      opacity: 0.74,
                      marginTop: 2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {book.author}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 'auto' }}>
                  <div
                    style={{
                      flex: 1,
                      height: 5,
                      borderRadius: isMetalio ? 999 : 0,
                      background: 'rgba(128,128,128,0.24)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: isMetalio ? '#0a84ff' : 'currentColor',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800 }}>
                    {prog ? `${pct}%` : book.format}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ButtonHints
        settings={settings}
        labels={['Back', 'Open', 'Up', 'Down']}
        onPress={onButton}
      />
    </>
  );
};
