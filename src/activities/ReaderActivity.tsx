import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ButtonHints, StatusBar } from '../components/EInkChrome';
import {
  BookmarkEntry,
  BookProgress,
  ClippingEntry,
  CrossPointSettings,
  HighlightColor,
  HighlightEntry,
  LogicalButton,
  VIETNAMESE_FONT_OPTIONS,
  VirtualBook,
} from '../types';
import { paginateChapter } from '../utils/paginator';

interface ReaderActivityProps {
  book: VirtualBook;
  progress: BookProgress;
  bookmarks: BookmarkEntry[];
  highlights: HighlightEntry[];
  settings: CrossPointSettings;
  canvasWidth: number;
  canvasHeight: number;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onUpdateProgress: (next: BookProgress) => void;
  onRecordReadingMs: (book: VirtualBook, ms: number, overallPercent: number, completed: boolean) => void;
  onAddBookmark: (entry: BookmarkEntry) => void;
  onRemoveBookmark: (id: string) => void;
  onAddClipping: (entry: ClippingEntry) => void;
  onAddHighlight: (entry: HighlightEntry) => void;
  onRemoveHighlight: (id: string) => void;
  onUpdateSettings: (patch: Partial<CrossPointSettings>) => void;
  onTriggerFlash: () => void;
  onExit: () => void;
}

type ReaderModal = 'none' | 'menu' | 'chapters' | 'bookmarks' | 'highlights' | 'text-settings' | 'toast';

const HIGHLIGHT_BG: Record<HighlightColor, string> = {
  amber: 'rgba(255, 214, 10, 0.42)',
  cyan: 'rgba(100, 210, 255, 0.38)',
  green: 'rgba(48, 209, 88, 0.35)',
};

const HIGHLIGHT_DOT: Record<HighlightColor, string> = {
  amber: '#ffd60a',
  cyan: '#64d2ff',
  green: '#30d158',
};

export const ReaderActivity: React.FC<ReaderActivityProps> = ({
  book,
  progress,
  bookmarks,
  highlights,
  settings,
  canvasWidth,
  canvasHeight,
  lastButtonEvent,
  onButton,
  onUpdateProgress,
  onRecordReadingMs,
  onAddBookmark,
  onRemoveBookmark,
  onAddClipping,
  onAddHighlight,
  onRemoveHighlight,
  onUpdateSettings,
  onTriggerFlash,
  onExit,
}) => {
  const [chapterIndex, setChapterIndex] = useState(
    Math.min(progress.chapterIndex, Math.max(0, book.chapters.length - 1))
  );
  const [pageIndex, setPageIndex] = useState(progress.pageInChapter);
  const [modal, setModal] = useState<ReaderModal>('none');
  const [menuSel, setMenuSel] = useState(0);
  const [toastMsg, setToastMsg] = useState('');
  const [highlightMode, setHighlightMode] = useState(false);
  const [highlightColor, setHighlightColor] = useState<HighlightColor>('amber');
  const [selectedText, setSelectedText] = useState('');
  const turnCountRef = useRef(0);

  const chapter = book.chapters[chapterIndex] || book.chapters[0];

  const pages = useMemo(
    () => paginateChapter(chapter, chapterIndex, canvasWidth, canvasHeight, settings),
    [chapter, chapterIndex, canvasWidth, canvasHeight, settings]
  );

  const safePageIndex = Math.min(pageIndex, Math.max(0, pages.length - 1));
  const currentPage = pages[safePageIndex] || pages[0];

  const overallPercent = useMemo(() => {
    const chCount = Math.max(1, book.chapters.length);
    const chShare = 1 / chCount;
    const inCh = (safePageIndex + 1) / Math.max(1, pages.length);
    return Math.min(100, Math.max(1, Math.round((chapterIndex * chShare + inCh * chShare) * 100)));
  }, [book.chapters.length, chapterIndex, safePageIndex, pages.length]);

  const completed = chapterIndex === book.chapters.length - 1 && safePageIndex === pages.length - 1;

  useEffect(() => {
    onUpdateProgress({
      bookId: book.id,
      chapterIndex,
      pageInChapter: safePageIndex,
      overallPercent,
      lastReadAt: Date.now(),
      completed,
    });
  }, [book.id, chapterIndex, safePageIndex, overallPercent, completed, onUpdateProgress]);

  useEffect(() => {
    const id = window.setInterval(() => {
      onRecordReadingMs(book, 5000, overallPercent, completed);
    }, 5000);
    return () => window.clearInterval(id);
  }, [book, overallPercent, completed, onRecordReadingMs]);

  const maybeFlash = () => {
    turnCountRef.current += 1;
    if (turnCountRef.current % settings.refreshFrequency === 0) {
      onTriggerFlash();
    }
  };

  const goNextPage = () => {
    if (safePageIndex + 1 < pages.length) {
      setPageIndex(safePageIndex + 1);
      maybeFlash();
    } else if (chapterIndex + 1 < book.chapters.length) {
      setChapterIndex(chapterIndex + 1);
      setPageIndex(0);
      onTriggerFlash();
    }
  };

  const goPrevPage = () => {
    if (safePageIndex > 0) {
      setPageIndex(safePageIndex - 1);
      maybeFlash();
    } else if (chapterIndex > 0) {
      const prevChIdx = chapterIndex - 1;
      const prevPages = paginateChapter(
        book.chapters[prevChIdx],
        prevChIdx,
        canvasWidth,
        canvasHeight,
        settings
      );
      setChapterIndex(prevChIdx);
      setPageIndex(Math.max(0, prevPages.length - 1));
      onTriggerFlash();
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setModal('toast');
    window.setTimeout(() => {
      setModal((m) => (m === 'toast' ? 'none' : m));
    }, 1500);
  };

  const bookBookmarks = useMemo(
    () => bookmarks.filter((b) => b.bookId === book.id),
    [bookmarks, book.id]
  );

  const bookHighlights = useMemo(
    () => highlights.filter((h) => h.bookId === book.id),
    [highlights, book.id]
  );

  const currentPageBookmark = bookBookmarks.find(
    (b) => b.chapterIndex === chapterIndex && b.pageInChapter === safePageIndex
  );

  const toggleCurrentBookmark = () => {
    if (currentPageBookmark) {
      onRemoveBookmark(currentPageBookmark.id);
      showToast('Bookmark removed');
    } else {
      onAddBookmark({
        id: `bm-${Date.now()}`,
        bookId: book.id,
        chapterIndex,
        chapterTitle: chapter.title,
        pageInChapter: safePageIndex,
        excerpt: currentPage?.paragraphs[0]?.slice(0, 72) || chapter.title,
        createdAt: Date.now(),
      });
      showToast('Page bookmarked');
    }
  };

  const handleParagraphHighlight = (pIdx: number, paraText: string) => {
    const existing = bookHighlights.find(
      (h) =>
        h.chapterIndex === chapterIndex &&
        h.pageInChapter === safePageIndex &&
        h.paragraphIndex === pIdx &&
        h.text === paraText
    );
    if (existing) {
      onRemoveHighlight(existing.id);
      showToast('Highlight removed');
      return;
    }
    onAddHighlight({
      id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookId: book.id,
      chapterIndex,
      chapterTitle: chapter.title,
      pageInChapter: safePageIndex,
      paragraphIndex: pIdx,
      text: paraText,
      color: highlightColor,
      createdAt: Date.now(),
    });
    showToast('Paragraph highlighted');
  };

  const handleSelectionHighlight = () => {
    const clean = selectedText.trim();
    if (!clean) return;
    const pIdx =
      currentPage?.paragraphs.findIndex((p) => p.includes(clean)) ?? 0;
    onAddHighlight({
      id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookId: book.id,
      chapterIndex,
      chapterTitle: chapter.title,
      pageInChapter: safePageIndex,
      paragraphIndex: Math.max(0, pIdx),
      text: clean,
      color: highlightColor,
      createdAt: Date.now(),
    });
    window.getSelection()?.removeAllRanges();
    setSelectedText('');
    showToast('Selection highlighted');
  };

  const renderParagraphWithHighlights = (para: string, pIdx: number) => {
    const pageMatches = bookHighlights.filter(
      (h) =>
        h.chapterIndex === chapterIndex &&
        h.pageInChapter === safePageIndex &&
        h.paragraphIndex === pIdx
    );

    if (pageMatches.length === 0) return para;

    // Whole-paragraph highlight takes priority cleanly
    const wholeMatch = pageMatches.find((h) => h.text === para);
    if (wholeMatch) {
      return (
        <mark
          style={{
            background: HIGHLIGHT_BG[wholeMatch.color],
            color: 'inherit',
            borderRadius: 4,
            padding: '1px 3px',
          }}
        >
          {para}
        </mark>
      );
    }

    // Substring selection highlights
    let nodes: React.ReactNode[] = [para];
    for (const h of pageMatches) {
      const nextNodes: React.ReactNode[] = [];
      nodes.forEach((part, idx) => {
        if (typeof part !== 'string') {
          nextNodes.push(part);
          return;
        }
        const pos = part.indexOf(h.text);
        if (pos === -1) {
          nextNodes.push(part);
        } else {
          if (pos > 0) nextNodes.push(part.slice(0, pos));
          nextNodes.push(
            <mark
              key={`${h.id}-${idx}`}
              style={{
                background: HIGHLIGHT_BG[h.color],
                color: 'inherit',
                borderRadius: 4,
                padding: '1px 3px',
              }}
            >
              {h.text}
            </mark>
          );
          if (pos + h.text.length < part.length) {
            nextNodes.push(part.slice(pos + h.text.length));
          }
        }
      });
      nodes = nextNodes;
    }
    return nodes;
  };

  const currentFont =
    VIETNAMESE_FONT_OPTIONS.find((f) => f.id === settings.fontFamily) || VIETNAMESE_FONT_OPTIONS[0];

  const MENU_OPTIONS = [
    { label: 'Chapters', action: () => { setMenuSel(chapterIndex); setModal('chapters'); } },
    {
      label: currentPageBookmark ? 'Remove Page Bookmark' : 'Bookmark This Page',
      action: () => {
        toggleCurrentBookmark();
      },
    },
    {
      label: highlightMode ? 'Turn Off Highlight Mode' : 'Highlight Paragraph Mode',
      action: () => {
        setHighlightMode((v) => !v);
        setModal('none');
      },
    },
    { label: `Bookmarks (${bookBookmarks.length})`, action: () => { setMenuSel(0); setModal('bookmarks'); } },
    { label: `Highlights (${bookHighlights.length})`, action: () => { setMenuSel(0); setModal('highlights'); } },
    {
      label: 'Save Excerpt Clipping',
      action: () => {
        const excerpt = currentPage?.paragraphs[0] || chapter.title;
        onAddClipping({
          id: `clip-${Date.now()}`,
          bookId: book.id,
          bookTitle: book.title,
          chapterTitle: chapter.title,
          text: excerpt,
          createdAt: Date.now(),
        });
        showToast('Excerpt clipped to /.crosspoint');
      },
    },
    { label: `Vietnamese Fonts & Text (${currentFont.label})`, action: () => { setMenuSel(0); setModal('text-settings'); } },
    {
      label: 'Force Full Refresh',
      action: () => {
        onTriggerFlash();
        setModal('none');
      },
    },
    { label: 'Exit to Home', action: onExit },
  ];

  useEffect(() => {
    if (!lastButtonEvent) return;
    const { btn } = lastButtonEvent;

    if (modal === 'none') {
      if (btn === 'Back') {
        onExit();
      } else if (btn === 'Confirm') {
        setMenuSel(0);
        setModal('menu');
      } else if (btn === 'Right' || btn === 'Down') {
        goNextPage();
      } else if (btn === 'Left' || btn === 'Up') {
        goPrevPage();
      }
      return;
    }

    if (btn === 'Back') {
      setModal(modal === 'menu' ? 'none' : 'menu');
      setMenuSel(0);
      return;
    }

    if (modal === 'menu') {
      if (btn === 'Up' || btn === 'Left') {
        setMenuSel((p) => (p - 1 + MENU_OPTIONS.length) % MENU_OPTIONS.length);
      } else if (btn === 'Down' || btn === 'Right') {
        setMenuSel((p) => (p + 1) % MENU_OPTIONS.length);
      } else if (btn === 'Confirm') {
        MENU_OPTIONS[menuSel]?.action();
      }
    } else if (modal === 'chapters') {
      if (btn === 'Up' || btn === 'Left') {
        setMenuSel((p) => (p - 1 + book.chapters.length) % book.chapters.length);
      } else if (btn === 'Down' || btn === 'Right') {
        setMenuSel((p) => (p + 1) % book.chapters.length);
      } else if (btn === 'Confirm') {
        setChapterIndex(menuSel);
        setPageIndex(0);
        setModal('none');
        onTriggerFlash();
      }
    } else if (modal === 'bookmarks') {
      const len = Math.max(1, bookBookmarks.length);
      if (btn === 'Up' || btn === 'Left') {
        setMenuSel((p) => (p - 1 + len) % len);
      } else if (btn === 'Down' || btn === 'Right') {
        setMenuSel((p) => (p + 1) % len);
      } else if (btn === 'Confirm' && bookBookmarks[menuSel]) {
        setChapterIndex(bookBookmarks[menuSel].chapterIndex);
        setPageIndex(bookBookmarks[menuSel].pageInChapter);
        setModal('none');
        onTriggerFlash();
      }
    } else if (modal === 'highlights') {
      const len = Math.max(1, bookHighlights.length);
      if (btn === 'Up' || btn === 'Left') {
        setMenuSel((p) => (p - 1 + len) % len);
      } else if (btn === 'Down' || btn === 'Right') {
        setMenuSel((p) => (p + 1) % len);
      } else if (btn === 'Confirm' && bookHighlights[menuSel]) {
        setChapterIndex(bookHighlights[menuSel].chapterIndex);
        setPageIndex(bookHighlights[menuSel].pageInChapter);
        setModal('none');
        onTriggerFlash();
      }
    } else if (modal === 'text-settings') {
      if (btn === 'Up') {
        setMenuSel((p) => (p - 1 + 4) % 4);
      } else if (btn === 'Down') {
        setMenuSel((p) => (p + 1) % 4);
      } else if (btn === 'Left' || btn === 'Right' || btn === 'Confirm') {
        const dir = btn === 'Left' ? -1 : 1;
        if (menuSel === 0) {
          const curIdx = VIETNAMESE_FONT_OPTIONS.findIndex((f) => f.id === settings.fontFamily);
          const nextIdx =
            (Math.max(0, curIdx) + dir + VIETNAMESE_FONT_OPTIONS.length) %
            VIETNAMESE_FONT_OPTIONS.length;
          onUpdateSettings({ fontFamily: VIETNAMESE_FONT_OPTIONS[nextIdx].id });
        } else if (menuSel === 1) {
          onUpdateSettings({
            fontPointSize: Math.min(24, Math.max(11, settings.fontPointSize + dir)),
          });
        } else if (menuSel === 2) {
          const heights: CrossPointSettings['lineHeightPercent'][] = [110, 125, 145, 160, 175];
          const idx =
            (heights.indexOf(settings.lineHeightPercent) + dir + heights.length) % heights.length;
          onUpdateSettings({ lineHeightPercent: heights[idx] });
        } else if (menuSel === 3) {
          onUpdateSettings({ screenInverted: !settings.screenInverted });
        }
      }
    }
  });

  const textAlign =
    settings.paragraphAlignment === 'justified' ? 'justify' : settings.paragraphAlignment;
  const isMetalio = settings.uiTheme === 'metalioplus';

  return (
    <>
      <StatusBar settings={settings} leftLabel={chapter.title} inReader />

      {/* Inline Reading Highlight & Bookmark Action Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          padding: `6px ${settings.screenMargin}px`,
          borderBottom: '1px solid rgba(128,128,128,0.18)',
          fontFamily: '"Be Vietnam Pro", sans-serif',
          fontSize: 11,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setHighlightMode((v) => !v)}
            style={{
              border: '1px solid rgba(128,128,128,0.35)',
              borderRadius: isMetalio ? 999 : 0,
              background: highlightMode ? HIGHLIGHT_DOT[highlightColor] : 'transparent',
              color: highlightMode ? '#111318' : 'var(--ink)',
              padding: '3px 9px',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {highlightMode ? '🖍 Highlight ON' : '🖍 Highlight'}
          </button>

          {(['amber', 'cyan', 'green'] as HighlightColor[]).map((c) => (
            <button
              key={c}
              type="button"
              title={`Highlight ${c}`}
              onClick={() => setHighlightColor(c)}
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                border: highlightColor === c ? '2px solid var(--ink)' : '1px solid rgba(128,128,128,0.4)',
                background: HIGHLIGHT_DOT[c],
                padding: 0,
                cursor: 'pointer',
              }}
            />
          ))}

          {selectedText.trim().length > 1 && (
            <button
              type="button"
              onClick={handleSelectionHighlight}
              style={{
                border: 'none',
                borderRadius: 999,
                background: '#0a84ff',
                color: '#ffffff',
                padding: '3px 9px',
                fontSize: 10.5,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              + Save Selection
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            onClick={() => {
              setMenuSel(0);
              setModal('highlights');
            }}
            style={{
              border: '1px solid rgba(128,128,128,0.3)',
              borderRadius: isMetalio ? 999 : 0,
              background: 'transparent',
              color: 'var(--ink)',
              padding: '3px 8px',
              fontSize: 10.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Notes ({bookHighlights.length + bookBookmarks.length})
          </button>
          <button
            type="button"
            onClick={toggleCurrentBookmark}
            style={{
              border: '1px solid rgba(128,128,128,0.35)',
              borderRadius: isMetalio ? 999 : 0,
              background: currentPageBookmark ? '#0a84ff' : 'transparent',
              color: currentPageBookmark ? '#ffffff' : 'var(--ink)',
              padding: '3px 9px',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {currentPageBookmark ? '★ Bookmarked' : '☆ Bookmark'}
          </button>
        </div>
      </div>

      <div
        className="cm-body"
        style={{
          position: 'relative',
          padding: `12px ${settings.screenMargin}px 8px`,
          fontFamily: currentFont.cssFamily,
          fontSize: `${settings.fontPointSize * 1.15}px`,
          lineHeight: settings.lineHeightPercent / 100,
          textAlign,
        }}
        onMouseUp={() => {
          const sel = window.getSelection()?.toString() || '';
          setSelectedText(sel);
        }}
        onClick={(e) => {
          if (modal !== 'none') return;
          if (highlightMode) return;
          const sel = window.getSelection()?.toString().trim();
          if (sel) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width;
          if (relX < 0.25) goPrevPage();
          else if (relX > 0.75) goNextPage();
          else {
            setMenuSel(0);
            setModal('menu');
          }
        }}
      >
        {currentPage?.title && (
          <h2
            style={{
              margin: '0 0 12px',
              paddingBottom: 7,
              borderBottom: '2px solid currentColor',
              fontSize: '1.22em',
              lineHeight: 1.25,
              textAlign: 'left',
            }}
          >
            {currentPage.title}
          </h2>
        )}

        <div style={{ flex: 1, overflow: 'hidden', userSelect: 'text' }}>
          {currentPage?.paragraphs.map((p, idx) => (
            <p
              key={idx}
              onClick={(e) => {
                if (!highlightMode) return;
                e.stopPropagation();
                handleParagraphHighlight(idx, p);
              }}
              style={{
                margin: '0 0 0.7em',
                textIndent: idx === 0 && currentPage.title ? 0 : '1.4em',
                cursor: highlightMode ? 'crosshair' : 'text',
                borderRadius: 6,
              }}
            >
              {renderParagraphWithHighlights(p, idx)}
            </p>
          ))}
        </div>

        {settings.statusBarProgress !== 'hide' && (
          <div
            style={{
              paddingTop: 6,
              borderTop: '1px solid rgba(128,128,128,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 11,
              fontFamily: '"Be Vietnam Pro", sans-serif',
              fontWeight: 700,
            }}
          >
            <span>
              {book.title.slice(0, 22)}
              {book.title.length > 22 ? '…' : ''}
            </span>
            <span>
              Ch {chapterIndex + 1}/{book.chapters.length} · p.{safePageIndex + 1}/{pages.length} ·{' '}
              {overallPercent}%
            </span>
          </div>
        )}

        {modal !== 'none' && modal !== 'toast' && (
          <div
            className="ios-glass-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              inset: 12,
              background: 'var(--paper)',
              border: '2px solid var(--ink)',
              borderRadius: isMetalio ? 24 : 0,
              display: 'flex',
              flexDirection: 'column',
              zIndex: 15,
              fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid rgba(128,128,128,0.28)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              <span>
                {modal === 'menu'
                  ? 'Reader Menu'
                  : modal === 'chapters'
                  ? 'Chapters'
                  : modal === 'bookmarks'
                  ? 'Bookmarks'
                  : modal === 'highlights'
                  ? 'Highlights & Bookmarks'
                  : 'Vietnamese Fonts & Text'}
              </span>
              <button
                type="button"
                onClick={() => setModal(modal === 'menu' ? 'none' : 'menu')}
                style={{
                  border: '1px solid currentColor',
                  borderRadius: 999,
                  background: 'transparent',
                  color: 'inherit',
                  padding: '3px 10px',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>

            <div className="cm-list">
              {modal === 'menu' &&
                MENU_OPTIONS.map((opt, idx) => (
                  <div
                    key={opt.label}
                    className="cm-row"
                    data-selected={menuSel === idx}
                    onClick={() => {
                      setMenuSel(idx);
                      opt.action();
                    }}
                  >
                    <span className="cm-row-title">{opt.label}</span>
                  </div>
                ))}

              {modal === 'chapters' &&
                book.chapters.map((ch, idx) => (
                  <div
                    key={ch.id}
                    className="cm-row"
                    data-selected={menuSel === idx}
                    onClick={() => {
                      setChapterIndex(idx);
                      setPageIndex(0);
                      setModal('none');
                      onTriggerFlash();
                    }}
                  >
                    <span className="cm-row-title">{ch.title}</span>
                    {idx === chapterIndex && <span className="cm-pill">Current</span>}
                  </div>
                ))}

              {modal === 'bookmarks' &&
                (bookBookmarks.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', opacity: 0.7, fontSize: 14 }}>
                    No bookmarks yet. Tap ☆ Bookmark in reading mode to save a page.
                  </div>
                ) : (
                  bookBookmarks.map((bm, idx) => (
                    <div
                      key={bm.id}
                      className="cm-row"
                      data-selected={menuSel === idx}
                      onClick={() => {
                        setChapterIndex(bm.chapterIndex);
                        setPageIndex(bm.pageInChapter);
                        setModal('none');
                        onTriggerFlash();
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="cm-row-title">
                          ★ {bm.chapterTitle} (p.{bm.pageInChapter + 1})
                        </div>
                        <div className="cm-row-sub">{bm.excerpt}</div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveBookmark(bm.id);
                        }}
                        style={{
                          border: '1px solid currentColor',
                          borderRadius: 999,
                          background: 'transparent',
                          color: 'inherit',
                          padding: '2px 8px',
                          fontSize: 11,
                          cursor: 'pointer',
                        }}
                      >
                        Del
                      </button>
                    </div>
                  ))
                ))}

              {modal === 'highlights' && (
                <>
                  {bookHighlights.length === 0 && bookBookmarks.length === 0 ? (
                    <div style={{ padding: 24, textAlign: 'center', opacity: 0.7, fontSize: 13 }}>
                      No highlights or bookmarks yet. Enable 🖍 Highlight to tap paragraphs, or select text and save!
                    </div>
                  ) : (
                    <>
                      {bookHighlights.map((hl, idx) => (
                        <div
                          key={hl.id}
                          className="cm-row"
                          data-selected={menuSel === idx}
                          onClick={() => {
                            setChapterIndex(hl.chapterIndex);
                            setPageIndex(hl.pageInChapter);
                            setModal('none');
                            onTriggerFlash();
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="cm-row-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span
                                style={{
                                  width: 10,
                                  height: 10,
                                  borderRadius: '50%',
                                  background: HIGHLIGHT_DOT[hl.color],
                                  display: 'inline-block',
                                  flexShrink: 0,
                                }}
                              />
                              <span>
                                {hl.chapterTitle} (p.{hl.pageInChapter + 1})
                              </span>
                            </div>
                            <div className="cm-row-sub">“{hl.text.slice(0, 96)}{hl.text.length > 96 ? '…' : ''}”</div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveHighlight(hl.id);
                            }}
                            style={{
                              border: '1px solid currentColor',
                              borderRadius: 999,
                              background: 'transparent',
                              color: 'inherit',
                              padding: '2px 8px',
                              fontSize: 11,
                              cursor: 'pointer',
                            }}
                          >
                            Del
                          </button>
                        </div>
                      ))}

                      {bookBookmarks.map((bm) => (
                        <div
                          key={bm.id}
                          className="cm-row"
                          onClick={() => {
                            setChapterIndex(bm.chapterIndex);
                            setPageIndex(bm.pageInChapter);
                            setModal('none');
                            onTriggerFlash();
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="cm-row-title">
                              ★ Bookmark · {bm.chapterTitle} (p.{bm.pageInChapter + 1})
                            </div>
                            <div className="cm-row-sub">{bm.excerpt}</div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveBookmark(bm.id);
                            }}
                            style={{
                              border: '1px solid currentColor',
                              borderRadius: 999,
                              background: 'transparent',
                              color: 'inherit',
                              padding: '2px 8px',
                              fontSize: 11,
                              cursor: 'pointer',
                            }}
                          >
                            Del
                          </button>
                        </div>
                      ))}
                    </>
                  )}
                </>
              )}

              {modal === 'text-settings' && (
                <>
                  <div
                    className="cm-row"
                    data-selected={menuSel === 0}
                    onClick={() => {
                      const curIdx = VIETNAMESE_FONT_OPTIONS.findIndex((f) => f.id === settings.fontFamily);
                      const nextIdx = (Math.max(0, curIdx) + 1) % VIETNAMESE_FONT_OPTIONS.length;
                      onUpdateSettings({ fontFamily: VIETNAMESE_FONT_OPTIONS[nextIdx].id });
                    }}
                  >
                    <div>
                      <div className="cm-row-title">Vietnamese Font</div>
                      <div className="cm-row-sub">{currentFont.category}</div>
                    </div>
                    <span className="cm-pill">{currentFont.label}</span>
                  </div>

                  {/* Direct font picker pills */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '6px 2px' }}>
                    {VIETNAMESE_FONT_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onUpdateSettings({ fontFamily: f.id })}
                        style={{
                          fontFamily: f.cssFamily,
                          border: '1.5px solid var(--ink)',
                          borderRadius: 999,
                          padding: '4px 10px',
                          fontSize: 11,
                          fontWeight: 700,
                          background: settings.fontFamily === f.id ? 'var(--ink)' : 'transparent',
                          color: settings.fontFamily === f.id ? 'var(--paper)' : 'var(--ink)',
                          cursor: 'pointer',
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div
                    className="cm-row"
                    data-selected={menuSel === 1}
                    onClick={() =>
                      onUpdateSettings({
                        fontPointSize: settings.fontPointSize >= 24 ? 11 : settings.fontPointSize + 1,
                      })
                    }
                  >
                    <span className="cm-row-title">Font Size</span>
                    <span className="cm-pill">{settings.fontPointSize} pt</span>
                  </div>
                  <div
                    className="cm-row"
                    data-selected={menuSel === 2}
                    onClick={() => {
                      const heights: CrossPointSettings['lineHeightPercent'][] = [110, 125, 145, 160, 175];
                      onUpdateSettings({
                        lineHeightPercent:
                          heights[(heights.indexOf(settings.lineHeightPercent) + 1) % heights.length],
                      });
                    }}
                  >
                    <span className="cm-row-title">Line Spacing</span>
                    <span className="cm-pill">{settings.lineHeightPercent}%</span>
                  </div>
                  <div
                    className="cm-row"
                    data-selected={menuSel === 3}
                    onClick={() => onUpdateSettings({ screenInverted: !settings.screenInverted })}
                  >
                    <span className="cm-row-title">Dark / Night Mode</span>
                    <span className="cm-pill">{settings.screenInverted ? 'ON' : 'OFF'}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {modal === 'toast' && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 56,
              transform: 'translateX(-50%)',
              background: 'var(--ink)',
              color: 'var(--paper)',
              borderRadius: 999,
              padding: '8px 18px',
              fontFamily: '"Be Vietnam Pro", sans-serif',
              fontSize: 13,
              fontWeight: 700,
              zIndex: 20,
            }}
          >
            {toastMsg}
          </div>
        )}
      </div>

      <ButtonHints
        settings={settings}
        labels={
          modal === 'none'
            ? ['Back', 'Menu', 'Prev', 'Next']
            : ['Close', 'Select', 'Up', 'Down']
        }
        onPress={onButton}
      />
    </>
  );
};
