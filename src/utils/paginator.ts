import { BookChapter, CrossPointSettings } from '../types';

export interface RenderedPage {
  chapterIndex: number;
  pageInChapter: number;
  totalPagesInChapter: number;
  title?: string;
  paragraphs: string[];
}

function visualLength(str: string): number {
  let len = 0;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    // CJK characters occupy roughly ~1.85 Latin character widths
    len += code > 0x2e80 ? 1.85 : 1;
  }
  return len;
}

function splitLongParagraph(text: string, maxUnits: number): string[] {
  if (visualLength(text) <= maxUnits) return [text];
  const chunks: string[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    let acc = 0;
    let end = cursor;
    let lastBreak = -1;
    while (end < text.length && acc < maxUnits) {
      const ch = text[end];
      acc += text.charCodeAt(end) > 0x2e80 ? 1.85 : 1;
      if (ch === ' ' || ch === '。' || ch === '，' || ch === '.' || ch === '；') {
        lastBreak = end + 1;
      }
      end++;
    }
    if (end < text.length && lastBreak > cursor + Math.floor((end - cursor) * 0.45)) {
      end = lastBreak;
    }
    chunks.push(text.slice(cursor, end).trim());
    cursor = end;
    while (cursor < text.length && text[cursor] === ' ') cursor++;
  }
  return chunks.filter(Boolean);
}

export function paginateChapter(
  chapter: BookChapter,
  chapterIndex: number,
  canvasWidth: number,
  canvasHeight: number,
  settings: CrossPointSettings
): RenderedPage[] {
  const sideRailOffset =
    settings.showButtonHints && (settings.menuBarPosition === 'left' || settings.menuBarPosition === 'right')
      ? 64
      : 0;
  const topBottomOffset = settings.showButtonHints ? 136 : 92;
  const usableWidth = Math.max(160, canvasWidth - settings.screenMargin * 2 - sideRailOffset);
  // Reserve status bar + reader toolbar + menu bar
  const usableHeight = Math.max(190, canvasHeight - topBottomOffset);

  const pxFont = settings.fontPointSize * 1.32;
  const lineHeightPx = pxFont * (settings.lineHeightPercent / 100);
  const avgCharWidth = pxFont * 0.52;
  const charsPerLine = Math.max(18, Math.floor(usableWidth / avgCharWidth));
  const linesPerPage = Math.max(6, Math.floor(usableHeight / lineHeightPx));
  const pageUnitBudget = charsPerLine * linesPerPage * 0.88;

  const normalizedParagraphs: string[] = [];
  for (const raw of chapter.paragraphs) {
    const parts = splitLongParagraph(raw, pageUnitBudget * 0.72);
    normalizedParagraphs.push(...parts);
  }

  const pages: RenderedPage[] = [];
  let currentParas: string[] = [];
  // Chapter title takes roughly 2.6 lines on page 0
  let usedLines = 2.8;

  for (const para of normalizedParagraphs) {
    const paraLines = Math.max(1, Math.ceil(visualLength(para) / charsPerLine)) + 0.55;
    if (currentParas.length > 0 && usedLines + paraLines > linesPerPage) {
      pages.push({
        chapterIndex,
        pageInChapter: pages.length,
        totalPagesInChapter: 0,
        title: pages.length === 0 ? chapter.title : undefined,
        paragraphs: currentParas,
      });
      currentParas = [para];
      usedLines = paraLines;
    } else {
      currentParas.push(para);
      usedLines += paraLines;
    }
  }

  if (currentParas.length > 0 || pages.length === 0) {
    pages.push({
      chapterIndex,
      pageInChapter: pages.length,
      totalPagesInChapter: 0,
      title: pages.length === 0 ? chapter.title : undefined,
      paragraphs: currentParas,
    });
  }

  const total = pages.length;
  for (const p of pages) p.totalPagesInChapter = total;
  return pages;
}
