import JSZip from 'jszip';
import { BookChapter, VirtualBook } from '../types';

export const BUILTIN_BOOKS: VirtualBook[] = [
  {
    id: 'builtin-truyen-kieu',
    path: '/Books/Truyện Kiều - Nguyễn Du.epub',
    title: 'Truyện Kiều · Văn Học Việt Nam',
    author: 'Nguyễn Du',
    format: 'EPUB',
    coverImage: '/assets/cover.jpg',
    addedAt: 1730000300000,
    isBuiltIn: true,
    chapters: [
      {
        id: 'tk-1',
        title: 'Khúc Mở Đầu · Đoạn Trường Tân Thanh',
        paragraphs: [
          'Trăm năm trong cõi người ta, chữ tài chữ mệnh khéo là ghét nhau. Trải qua một cuộc bể dâu, những điều trông thấy mà đau đớn lòng. Lạ gì bỉ sắc tư phong, trời xanh quen thói má hồng đánh ghen.',
          'Đầu lòng hai ả tố nga, Thúy Kiều là chị, em là Thúy Vân. Mai cốt cách, tuyết tinh thần, mỗi người một vẻ, mười phân vẹn mười.',
          'Vân xem trang trọng khác vời, khuôn trăng đầy đặn, nét ngài nở nang. Hoa cười ngọc thốt đoan trang, mây thua nước tóc, tuyết nhường màu da.',
          'Kiều càng sắc sảo mặn mà, so bề tài sắc lại là phần hơn. Làn thu thủy, nét xuân sơn, hoa ghen thua thắm, liễu hờn kém xanh.',
        ],
      },
      {
        id: 'tk-2',
        title: 'Thanh Minh Trong Tiết Tháng Ba',
        paragraphs: [
          'Ngày xuân con én đưa thoi, thiều quang chín chục đã ngoài sáu mươi. Cỏ non xanh tận chân trời, cành lê trắng điểm một vài bông hoa.',
          'Thanh minh trong tiết tháng ba, lễ là tảo mộ, hội là đạp thanh. Gần xa nô nức yến anh, chị em sắm sửa bộ hành chơi xuân.',
          'Dập dìu tài tử giai nhân, ngựa xe như nước áo quần như nêm. Ngổn ngang gò đống kéo lên, thoi vàng vó rắc tro tiền giấy bay.',
        ],
      },
      {
        id: 'tk-3',
        title: 'Thử Nghiệm Font Tiếng Việt · MetalioPlus V1.0',
        paragraphs: [
          'Bộ gõ và trình đọc CrossMux hỗ trợ đầy đủ 8 kiểu chữ tiếng Việt chuẩn dấu thanh: Be Vietnam Pro, Lexend, Noto Serif VN, Lora VN, Merriweather VN, Source Serif 4 VN, Playfair Display VN và JetBrains Mono VN.',
          'Kiểm tra dấu phụ & thanh điệu: Ă ă Â â Đ đ Ê ê Ô ô Ơ ơ Ư ư — Sắc, Huyền, Hỏi, Ngã, Nặng: Á À Ả Ã Ạ · Ắ Ằ Ẳ Ẵ Ặ · Ấ Ầ Ẩ Ẫ Ậ · Ớ Ờ Ở Ỡ Ợ · Ứ Ừ Ử Ữ Ự.',
          'Bạn có thể mở Menu Đọc (phím Enter / OK) → Cài đặt chữ để chuyển đổi ngay lập tức giữa 8 font tiếng Việt, điều chỉnh cỡ chữ, giãn dòng và lề trang.',
        ],
      },
    ],
  },
  {
    id: 'builtin-user-guide',
    path: '/Books/CrossMux User Guide.epub',
    title: 'CrossMux User Guide',
    author: 'CrossMux Community',
    format: 'EPUB',
    coverImage: '/assets/cover.jpg',
    addedAt: 1730000000000,
    isBuiltIn: true,
    chapters: [
      {
        id: 'ch-1',
        title: '1. Getting Started',
        paragraphs: [
          'The CrossMux Quick User Guide covers the essentials of your first reading session. CrossMux is lightweight reading firmware for ESP32-based e-ink devices, primarily for EPUB, TXT, XTC/XTCH, and image viewing.',
          'To get started: insert your SD card (or upload books directly into the simulator File Transfer tab), choose your interface language and UI theme, and open a book from Library or Browse Files.',
          'Note on /.crosspoint/: Do not casually delete /.crosspoint/ from the SD card. It stores reading progress, caches, bookmarks, reading statistics, and device settings.',
        ],
      },
      {
        id: 'ch-2',
        title: '2. Basic Controls',
        paragraphs: [
          'Button positions and counts vary by device. On the Xteink X4, four remappable controls sit along the bottom bezel (default: Back, Confirm, Left, Right), paired with a right-side Up/Down rocker and Power key.',
          'On the Xteink X3, Up and Down sit on opposite vertical edges in portrait orientation, with Power along the top edge.',
          'Confirm opens the selected item or enters the reader menu. Back returns to the previous screen or closes a menu. Up/Down or Left/Right navigate menus and turn pages.',
        ],
      },
      {
        id: 'ch-3',
        title: '3. Reading & Text Layout',
        paragraphs: [
          'CrossMux renders reflowable EPUB and TXT books with configurable Noto Serif, Noto Sans, or Monospace typography, adjustable point size (11pt to 22pt), line spacing, screen margins, and paragraph alignment.',
          'While reading, press Confirm (or Enter / click center) to open the Reader Menu for Chapters, Bookmarks, Clippings, Text Settings, and Progress Jump.',
          'Brief flashing, inversion, or light ghosting during page turns is normal for e-ink displays. Adjust Refresh Frequency under Settings > Display to control how often a full screen inversion clears ghosting.',
        ],
      },
      {
        id: 'ch-4',
        title: '4. Apps, Analytics & Standby',
        paragraphs: [
          'Beyond reading, CrossMux includes lightweight apps designed within the ESP32-C3 380KB RAM budget: Reading Stats & 12-week Heatmap, Standby Clock & Chinese Almanac faces, 2048, Minesweeper, Sudoku, Electronic Woodfish, Calculator, and Ugly Avatar.',
          'Reading sessions automatically record elapsed reading time and page progress into Reading Stats, updating your daily goal ring and streak count.',
          'Press the Power button (P key) at any time to preview your configured Sleep Screen (Dark, Light, Book Cover, or Quick Resume).',
        ],
      },
    ],
  },
  {
    id: 'builtin-eink-craft',
    path: '/Books/The Paper & Pixel Manifesto.epub',
    title: 'The Paper & Pixel Manifesto',
    author: 'Elena Vance',
    format: 'EPUB',
    addedAt: 1730000100000,
    isBuiltIn: true,
    chapters: [
      {
        id: 'p-1',
        title: 'Chapter I: Reflective Light',
        paragraphs: [
          'Unlike emissive glass panels that project photons straight into the retina, electrophoretic ink settles physical microcapsules of black and white pigment into place and then asks for zero power to remain legible.',
          'Reading on reflective paper-like ink changes the cadence of attention. Without notifications, badges, or infinite feeds competing for the next millisecond, a paragraph can finally occupy the entire quiet room of your mind.',
          'Good reading software honors that stillness. Every pixel drawn to an e-ink framebuffer costs latency and battery; every redundant animation is a tax on serenity.',
        ],
      },
      {
        id: 'p-2',
        title: 'Chapter II: Constraints as Craft',
        paragraphs: [
          'When your shared firmware baseline has roughly 380 kilobytes of usable RAM and no PSRAM, bloat becomes physically impossible. You cannot hide sloppy architecture behind gigabytes of heap.',
          'Instead, you stream chapters cleanly, share a single 48-kilobyte monochrome framebuffer across activities, release resources the instant an activity exits, and keep user-facing text crisp and unhurried.',
          'Paradoxically, hardware scarcity produces the cleanest software experience: instant wake, deterministic buttons, and distraction-free focus.',
        ],
      },
      {
        id: 'p-3',
        title: 'Chapter III: Marginalia',
        paragraphs: [
          'A book only truly becomes yours when you leave traces inside it—bookmarks folded at a turning point, highlighted clippings saved to revisit months later, and quiet hours accumulated day after day.',
          'Whether you read five minutes before sleep or an hour on a Sunday morning train, consistency turns small pockets of time into entire libraries finished.',
        ],
      },
    ],
  },
  {
    id: 'builtin-daodejing',
    path: '/Books/道德经 (Dao De Jing Excerpt).txt',
    title: '道德经 · Dao De Jing',
    author: '老子 (Laozi)',
    format: 'TXT',
    addedAt: 1730000200000,
    isBuiltIn: true,
    chapters: [
      {
        id: 'd-1',
        title: '第一章 · Chapter 1',
        paragraphs: [
          '道可道，非常道。名可名，非常名。无名天地之始；有名万物之母。故常无欲，以观其妙；常有欲，以观其徼。此两者，同出而异名，同谓之玄。玄之又玄，众妙之门。',
          'The Tao that can be told is not the eternal Tao. The name that can be named is not the eternal name. The nameless is the beginning of heaven and earth; the named is the mother of ten thousand things.',
        ],
      },
      {
        id: 'd-2',
        title: '第八章 · Chapter 8',
        paragraphs: [
          '上善若水。水善利万物而不争，处众人之所恶，故几于道。居善地，心善渊，与善仁，言善信，政善治，事善能，动善时。夫唯不争，故无尤。',
          'Highest good is like water. Water benefits ten thousand things without contending, settling in places others disdain; therefore it is close to the Tao.',
        ],
      },
      {
        id: 'd-3',
        title: '第十一章 · Chapter 11',
        paragraphs: [
          '三十辐共一毂，当其无，有车之用。埏埴以为器，当其无，有器之用。凿户牖以为室，当其无，有室之用。故有之以为利，无之以为用。',
          'Thirty spokes share one hub; it is on the empty space inside that the usefulness of the wheel depends. Clay is shaped into a vessel; it is the hollow within that makes it useful.',
        ],
      },
    ],
  },
];

function stripXmlToParagraphs(xmlText: string): { title?: string; paragraphs: string[] } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'text/html');
  const titleEl = doc.querySelector('h1, h2, title');
  const title = titleEl?.textContent?.trim() || undefined;

  const blockEls = Array.from(doc.querySelectorAll('p, h1, h2, h3, li, blockquote'));
  const paragraphs: string[] = [];
  for (const el of blockEls) {
    // Avoid duplicating nested p inside blockquote
    if (el.tagName.toLowerCase() === 'blockquote' && el.querySelector('p')) continue;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length > 0) {
      paragraphs.push(text);
    }
  }
  if (paragraphs.length === 0) {
    const fallback = (doc.body?.textContent || '').trim();
    if (fallback) {
      paragraphs.push(
        ...fallback
          .split(/\n{2,}/)
          .map((s) => s.replace(/\s+/g, ' ').trim())
          .filter(Boolean)
      );
    }
  }
  return { title, paragraphs };
}

export async function parseUploadedBook(file: File): Promise<VirtualBook> {
  const lower = file.name.toLowerCase();
  const baseName = file.name.replace(/\.[^.]+$/, '');
  const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (lower.endsWith('.epub')) {
    const zip = await JSZip.loadAsync(file);
    let opfPath = '';
    const containerFile = zip.file('META-INF/container.xml');
    if (containerFile) {
      const containerXml = await containerFile.async('text');
      const match = containerXml.match(/full-path=["']([^"']+)["']/i);
      if (match) opfPath = match[1];
    }

    let title = baseName;
    let author = 'Imported EPUB';
    const spinePaths: string[] = [];

    if (opfPath && zip.file(opfPath)) {
      const opfText = await zip.file(opfPath)!.async('text');
      const opfDoc = new DOMParser().parseFromString(opfText, 'application/xml');
      const dcTitle = opfDoc.querySelector('title')?.textContent?.trim();
      const dcAuthor = opfDoc.querySelector('creator')?.textContent?.trim();
      if (dcTitle) title = dcTitle;
      if (dcAuthor) author = dcAuthor;

      const baseDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
      const manifestMap = new Map<string, string>();
      opfDoc.querySelectorAll('manifest > item').forEach((item) => {
        const itemId = item.getAttribute('id');
        const href = item.getAttribute('href');
        if (itemId && href) {
          manifestMap.set(itemId, decodeURIComponent(baseDir + href));
        }
      });

      opfDoc.querySelectorAll('spine > itemref').forEach((ref) => {
        const idref = ref.getAttribute('idref');
        if (idref && manifestMap.has(idref)) {
          spinePaths.push(manifestMap.get(idref)!);
        }
      });
    }

    if (spinePaths.length === 0) {
      zip.forEach((relPath) => {
        if (/\.(xhtml|html|htm)$/i.test(relPath) && !relPath.startsWith('META-INF/')) {
          spinePaths.push(relPath);
        }
      });
      spinePaths.sort();
    }

    const chapters: BookChapter[] = [];
    for (let i = 0; i < spinePaths.length && i < 60; i++) {
      const entry = zip.file(spinePaths[i]);
      if (!entry) continue;
      const html = await entry.async('text');
      const parsed = stripXmlToParagraphs(html);
      if (parsed.paragraphs.length > 0) {
        chapters.push({
          id: `ep-${i}`,
          title: parsed.title || `Section ${chapters.length + 1}`,
          paragraphs: parsed.paragraphs,
        });
      }
    }

    if (chapters.length === 0) {
      chapters.push({
        id: 'empty',
        title: title,
        paragraphs: ['No readable text sections were found in this EPUB archive.'],
      });
    }

    return {
      id,
      path: `/Books/${file.name}`,
      title,
      author,
      format: 'EPUB',
      chapters,
      addedAt: Date.now(),
    };
  }

  // TXT / MD / XHTML
  const text = await file.text();
  if (lower.endsWith('.xhtml') || lower.endsWith('.html')) {
    const parsed = stripXmlToParagraphs(text);
    return {
      id,
      path: `/Books/${file.name}`,
      title: parsed.title || baseName,
      author: 'Local File',
      format: 'TXT',
      chapters: [
        {
          id: 'ch-1',
          title: parsed.title || baseName,
          paragraphs: parsed.paragraphs.length ? parsed.paragraphs : ['(Empty document)'],
        },
      ],
      addedAt: Date.now(),
    };
  }

  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const chapters: BookChapter[] = [];
  let currentTitle = 'Chapter 1';
  let buffer: string[] = [];

  const flush = () => {
    const joined = buffer.join('\n').trim();
    if (!joined) return;
    const paras = joined
      .split(/\n{2,}/)
      .map((p) => p.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (paras.length > 0) {
      chapters.push({
        id: `txt-${chapters.length + 1}`,
        title: currentTitle,
        paragraphs: paras,
      });
    }
    buffer = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      /^(#{1,3}\s+.+|chapter\s+\d+.*|第[一二三四五六七八九十百千0-9]+[章回节].*)$/i.test(trimmed) &&
      trimmed.length < 80
    ) {
      flush();
      currentTitle = trimmed.replace(/^#+\s*/, '');
    } else {
      buffer.push(line);
    }
  }
  flush();

  if (chapters.length === 0) {
    chapters.push({
      id: 'txt-1',
      title: baseName,
      paragraphs: ['(Empty text file)'],
    });
  }

  return {
    id,
    path: `/Books/${file.name}`,
    title: baseName,
    author: 'Local File',
    format: lower.endsWith('.md') ? 'MD' : 'TXT',
    chapters,
    addedAt: Date.now(),
  };
}
