# CrossMux — Web Simulator & Interactive Firmware Workbench

This web application is an interactive browser port and simulator of **CrossMux** (imported from `Hifooddev/crossmux`), a community e-ink reader firmware for ESP32-based Xteink X3/X4 devices.

## Features Ported

- **Xteink X3 / X4 Hardware Rig**: Switchable device profiles (`480×800` X4 and `528×792` X3), four orientations with rotated safe-margin overlays, Black/White shells, Night Mode polarity inversion, e-ink full-refresh flash simulation, clickable physical front/side/power buttons, and keyboard shortcuts (`Arrows`, `Enter`, `Esc`/`Backspace`, `P`).
- **Home Launcher & Themes**: Supports **Lyra**, **INX Grid**, and **Classic** home layouts with Quick Resume.
- **EPUB / TXT / MD Reader**: Dynamic reflow pagination adapted to canvas dimensions and typography settings (font family, point size, line spacing, margins, alignment), chapter navigation, bookmarks, clippings, and a built-in **CrossMux User Guide** plus sample books.
- **File Transfer & Virtual SD Card**: Upload local `.epub`, `.txt`, or `.md` files directly in the browser (persisted in `localStorage`).
- **CrossMux Apps**:
  - **Reading Stats**: Daily reading goal bar, streaks, 12-week activity heatmap, per-book breakdown, and saved clippings.
  - **Standby Faces**: Sloppy Clock Face (Normal / Immersive / Inverted) and Chinese Almanac Face (老黄历) with lunar date, GanZhi, 24 solar terms, and Yi/Ji.
  - **Games & Tools**: 2048, Minesweeper, Sudoku, Electronic Woodfish (电子木鱼), Calculator, and Ugly Avatar procedural sketch generator.
- **Settings**: 6-group settings menu (Display, Reader, Controls, App Visibility, System) and Sleep Screen mode.

## Omitted / Stubbed Hardware Capabilities

- ESP32-C3/S3 hardware flashing, SPIFFS/FATFS SD card hardware drivers, Wi-Fi HTTP/OPDS/WebDAV sockets, Bluetooth HID page turner pairing, WeRead network sync, and native C++ `.cpfont`/framebuffer decoders.

## Running Locally

```bash
npm install
npm run dev
```

Runs on `http://0.0.0.0:3000`. See [LICENSE](./LICENSE) for repository licensing.
