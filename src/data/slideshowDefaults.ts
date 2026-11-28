import { SlideshowImage } from '../types';

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_SLIDESHOW_FOLDERS = [
  'Nature & Zen',
  'Architecture',
  'Book Covers',
  'Custom Folder',
];

export const BUILTIN_SLIDESHOW_IMAGES: SlideshowImage[] = [
  {
    id: 'slide-nature-1',
    folder: 'Nature & Zen',
    name: 'Misty Peaks · Núi Sương Mù',
    caption: 'Quiet mountain ridges at dawn',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f2f3f5"/>
            <stop offset="100%" stop-color="#d7dce2"/>
          </linearGradient>
        </defs>
        <rect width="480" height="640" fill="url(#sky)"/>
        <circle cx="355" cy="130" r="46" fill="#ffffff" opacity="0.9"/>
        <path d="M0 360 Q110 270 210 330 T480 300 L480 640 L0 640 Z" fill="#9ba3ae"/>
        <path d="M0 430 Q140 350 280 410 T480 390 L480 640 L0 640 Z" fill="#5b6470"/>
        <path d="M0 515 Q170 465 320 510 T480 485 L480 640 L0 640 Z" fill="#1e2229"/>
      </svg>
    `),
  },
  {
    id: 'slide-nature-2',
    folder: 'Nature & Zen',
    name: 'Lotus Pond · Hồ Sen Tĩnh Lặng',
    caption: 'Still water and morning mist',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640">
        <rect width="480" height="640" fill="#eceef2"/>
        <circle cx="240" cy="210" r="95" fill="#d3d8e0"/>
        <line x1="60" y1="430" x2="420" y2="430" stroke="#8a939f" stroke-width="2"/>
        <ellipse cx="180" cy="470" rx="68" ry="16" fill="#3a404a"/>
        <ellipse cx="315" cy="500" rx="52" ry="12" fill="#596270"/>
        <path d="M180 465 Q180 390 198 355" stroke="#22262c" stroke-width="3" fill="none"/>
        <path d="M198 355 C182 332, 188 310, 198 300 C208 310, 214 332, 198 355 Z" fill="#181a1f"/>
        <line x1="110" y1="540" x2="370" y2="540" stroke="#adb5c0" stroke-width="2"/>
      </svg>
    `),
  },
  {
    id: 'slide-nature-3',
    folder: 'Nature & Zen',
    name: 'Bamboo Wind · Rừng Trúc',
    caption: 'Minimal ink bamboo study',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640">
        <rect width="480" height="640" fill="#f5f5f2"/>
        <g stroke="#1b1e23" stroke-linecap="round">
          <line x1="135" y1="620" x2="155" y2="80" stroke-width="8"/>
          <line x1="220" y1="620" x2="210" y2="120" stroke-width="6"/>
          <line x1="330" y1="620" x2="345" y2="60" stroke-width="10"/>
        </g>
        <g fill="#2b3038">
          <ellipse cx="185" cy="180" rx="28" ry="6" transform="rotate(-24 185 180)"/>
          <ellipse cx="115" cy="240" rx="30" ry="6" transform="rotate(20 115 240)"/>
          <ellipse cx="290" cy="150" rx="32" ry="7" transform="rotate(28 290 150)"/>
          <ellipse cx="375" cy="215" rx="28" ry="6" transform="rotate(-18 375 215)"/>
          <ellipse cx="250" cy="295" rx="26" ry="5" transform="rotate(-22 250 295)"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'slide-arch-1',
    folder: 'Architecture',
    name: 'MetalioPlus Glass Pavilion',
    caption: 'Minimalist geometric arches',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640">
        <rect width="480" height="640" fill="#e9ecf1"/>
        <rect x="65" y="110" width="350" height="420" rx="28" fill="#ffffff" stroke="#1c1f24" stroke-width="3"/>
        <path d="M115 530 L115 280 A125 125 0 0 1 365 280 L365 530 Z" fill="#1c1f24"/>
        <path d="M165 530 L165 305 A75 75 0 0 1 315 305 L315 530 Z" fill="#d9dfe8"/>
        <circle cx="240" cy="180" r="24" fill="#1c1f24"/>
      </svg>
    `),
  },
  {
    id: 'slide-arch-2',
    folder: 'Architecture',
    name: 'Sunlit Stairwell · Cầu Thang Ánh Sáng',
    caption: 'Shadow & light geometry',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640">
        <rect width="480" height="640" fill="#181a1f"/>
        <polygon points="0,0 320,0 160,640 0,640" fill="#f3f5f8"/>
        <g fill="#2b303a">
          <rect x="190" y="160" width="290" height="36"/>
          <rect x="220" y="230" width="260" height="36"/>
          <rect x="250" y="300" width="230" height="36"/>
          <rect x="280" y="370" width="200" height="36"/>
          <rect x="310" y="440" width="170" height="36"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'slide-cover-1',
    folder: 'Book Covers',
    name: 'CrossMux Hardware Edition',
    caption: 'Xteink X4 Cover Photo',
    dataUrl: '/assets/cover.jpg',
  },
  {
    id: 'slide-cover-2',
    folder: 'Book Covers',
    name: 'Truyện Kiều · Nguyễn Du',
    caption: 'Vietnamese Literary Classic',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640">
        <rect width="480" height="640" fill="#f6f4ee"/>
        <rect x="44" y="44" width="392" height="552" rx="22" fill="none" stroke="#1d1e1c" stroke-width="4"/>
        <text x="240" y="210" text-anchor="middle" font-family="Georgia, serif" font-size="44" font-weight="700" fill="#1d1e1c">TRUYỆN KIỀU</text>
        <text x="240" y="265" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#5e6268">NGUYỄN DU</text>
        <circle cx="240" cy="400" r="68" fill="none" stroke="#1d1e1c" stroke-width="3"/>
        <path d="M200 410 Q240 355 280 410" fill="none" stroke="#1d1e1c" stroke-width="3"/>
      </svg>
    `),
  },
];
