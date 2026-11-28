import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookProgress,
  CrossPointSettings,
  DeepSleepIntervalSec,
  SlideshowImage,
  VirtualBook,
} from '../types';
import { computeChineseAlmanac } from '../utils/almanac';

interface SleepScreenProps {
  settings: CrossPointSettings;
  recentBook: VirtualBook | null;
  progress: BookProgress | undefined;
  slideshowImages: SlideshowImage[];
  onUpdateSettings: (patch: Partial<CrossPointSettings>) => void;
  onAddSlideshowImages: (images: SlideshowImage[]) => void;
  onWake: () => void;
}

const INTERVAL_OPTIONS: DeepSleepIntervalSec[] = [30, 60, 90, 120];

export const SleepScreen: React.FC<SleepScreenProps> = ({
  settings,
  recentBook,
  progress,
  slideshowImages,
  onUpdateSettings,
  onAddSlideshowImages,
  onWake,
}) => {
  const folderImages = useMemo(() => {
    const matched = slideshowImages.filter((img) => img.folder === settings.slideshowFolder);
    return matched.length > 0 ? matched : slideshowImages;
  }, [slideshowImages, settings.slideshowFolder]);

  const availableFolders = useMemo(() => {
    const set = new Set<string>(['Nature & Zen', 'Architecture', 'Book Covers', 'Custom Folder']);
    slideshowImages.forEach((img) => set.add(img.folder));
    return Array.from(set);
  }, [slideshowImages]);

  const [slideIdx, setSlideIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(settings.deepSleepIntervalSec);
  const [showControls, setShowControls] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const folderInputRef = useRef<HTMLInputElement>(null);
  const secondsRef = useRef<number>(settings.deepSleepIntervalSec);

  // Reset countdown when interval or folder changes
  useEffect(() => {
    secondsRef.current = settings.deepSleepIntervalSec;
    setSecondsLeft(settings.deepSleepIntervalSec);
  }, [settings.deepSleepIntervalSec, settings.slideshowFolder]);

  // 1-second tick for slideshow auto-advance and minute-level clock update
  useEffect(() => {
    if (settings.sleepScreen !== 'slideshow') return;
    const id = window.setInterval(() => {
      const d = new Date();
      setNow((prev) =>
        prev.getMinutes() === d.getMinutes() &&
        prev.getHours() === d.getHours() &&
        prev.getDate() === d.getDate()
          ? prev
          : d
      );
      secondsRef.current -= 1;
      if (secondsRef.current <= 0) {
        secondsRef.current = settings.deepSleepIntervalSec;
        setSlideIdx((idx) => (idx + 1) % Math.max(1, folderImages.length));
      }
      setSecondsLeft(secondsRef.current);
    }, 1000);
    return () => window.clearInterval(id);
  }, [settings.sleepScreen, settings.deepSleepIntervalSec, folderImages.length]);

  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const almanac = useMemo(() => computeChineseAlmanac(now), [dayKey]);
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  const handleFolderUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 24);
    if (imageFiles.length === 0) return;

    const firstRel = (imageFiles[0] as File & { webkitRelativePath?: string }).webkitRelativePath || '';
    const folderName = firstRel.includes('/') ? firstRel.split('/')[0] : 'Custom Folder';

    const loaded: SlideshowImage[] = await Promise.all(
      imageFiles.map(
        (file) =>
          new Promise<SlideshowImage>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              resolve({
                id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                folder: folderName,
                name: file.name,
                dataUrl: String(reader.result || ''),
              });
            };
            reader.readAsDataURL(file);
          })
      )
    );

    onAddSlideshowImages(loaded.filter((x) => x.dataUrl));
    onUpdateSettings({ slideshowFolder: folderName, sleepScreen: 'slideshow' });
    setSlideIdx(0);
  };

  if (settings.sleepScreen === 'slideshow') {
    const activeSlide = folderImages[slideIdx % Math.max(1, folderImages.length)];
    const pct = Math.round(
      ((settings.deepSleepIntervalSec - secondsLeft) / settings.deepSleepIntervalSec) * 100
    );

    return (
      <div
        onClick={() => setShowControls((v) => !v)}
        style={{
          position: 'relative',
          flex: 1,
          background: '#0b0d12',
          color: '#ffffff',
          overflow: 'hidden',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {activeSlide && (
          <img
            src={activeSlide.dataUrl}
            alt=""
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: settings.uiTheme === 'metalioplus' ? 'none' : 'grayscale(100%) contrast(1.1)',
            }}
          />
        )}

        {/* Top gradient & MetalioPlus V1.0 Lock Screen Solar + Lunar Calendar */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: '28px 22px 18px',
            background: 'linear-gradient(180deg, rgba(8,10,14,0.72) 0%, rgba(8,10,14,0) 100%)',
            textAlign: 'center',
          }}
        >
          {settings.slideshowShowCalendarOverlay && (
            <>
              <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.92 }}>
                {almanac.weekdayVi}, {almanac.gregFullVi}
              </div>
              <div
                style={{
                  fontSize: 64,
                  fontWeight: 800,
                  lineHeight: 1.02,
                  letterSpacing: '-0.03em',
                  marginTop: 4,
                  textShadow: '0 4px 20px rgba(0,0,0,0.45)',
                }}
              >
                {hh}:{mm}
              </div>
              <div
                style={{
                  display: 'inline-block',
                  marginTop: 8,
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: 'rgba(18, 22, 30, 0.62)',
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                Âm lịch: {almanac.lunarDateVi}
              </div>
            </>
          )}
        </div>

        {/* Bottom Deep Sleep Slideshow Controls & Progress */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'relative',
            zIndex: 3,
            padding: '16px 16px 18px',
            background: 'linear-gradient(0deg, rgba(8,10,14,0.88) 0%, rgba(8,10,14,0) 100%)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {showControls && (
            <div
              style={{
                borderRadius: 20,
                padding: 12,
                background: 'rgba(20, 24, 32, 0.94)',
                border: '1px solid rgba(255,255,255,0.18)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, fontWeight: 700 }}>
                <span>Folder: {settings.slideshowFolder}</span>
                <button
                  type="button"
                  onClick={() => folderInputRef.current?.click()}
                  style={{
                    border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: 999,
                    background: 'rgba(10,132,255,0.35)',
                    color: '#fff',
                    padding: '4px 10px',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  + Select Folder
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {availableFolders.map((folder) => (
                  <button
                    key={folder}
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ slideshowFolder: folder });
                      setSlideIdx(0);
                    }}
                    style={{
                      border: '1px solid rgba(255,255,255,0.22)',
                      borderRadius: 999,
                      padding: '4px 10px',
                      fontSize: 11,
                      fontWeight: 700,
                      background: settings.slideshowFolder === folder ? '#0a84ff' : 'rgba(255,255,255,0.08)',
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    {folder}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700 }}>Interval:</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {INTERVAL_OPTIONS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdateSettings({ deepSleepIntervalSec: sec })}
                      style={{
                        border: '1px solid rgba(255,255,255,0.25)',
                        borderRadius: 999,
                        padding: '4px 10px',
                        fontSize: 11,
                        fontWeight: 800,
                        background:
                          settings.deepSleepIntervalSec === sec ? '#ffffff' : 'rgba(255,255,255,0.08)',
                        color: settings.deepSleepIntervalSec === sec ? '#111318' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    secondsRef.current = settings.deepSleepIntervalSec;
                    setSlideIdx((i) => (i - 1 + folderImages.length) % Math.max(1, folderImages.length));
                    setSecondsLeft(settings.deepSleepIntervalSec);
                  }}
                  style={{
                    flex: 1,
                    border: '1px solid rgba(255,255,255,0.25)',
                    borderRadius: 12,
                    padding: '6px',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ◀ Prev Photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    secondsRef.current = settings.deepSleepIntervalSec;
                    setSlideIdx((i) => (i + 1) % Math.max(1, folderImages.length));
                    setSecondsLeft(settings.deepSleepIntervalSec);
                  }}
                  style={{
                    flex: 1,
                    border: '1px solid rgba(255,255,255,0.25)',
                    borderRadius: 12,
                    padding: '6px',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Next Photo ▶
                </button>
              </div>
            </div>
          )}

          {/* Slideshow status bar & Wake pill (no picture name shown) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.88 }}>
              {slideIdx + 1}/{folderImages.length} · Next in {secondsLeft}s
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={() => setShowControls((v) => !v)}
                style={{
                  border: '1px solid rgba(255,255,255,0.28)',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.14)',
                  color: '#fff',
                  padding: '5px 11px',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {showControls ? 'Hide' : 'Folder / Timer'}
              </button>
              <button
                type="button"
                onClick={onWake}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  background: '#ffffff',
                  color: '#111318',
                  padding: '5px 13px',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Wake
              </button>
            </div>
          </div>

          <div style={{ height: 3, borderRadius: 999, background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: '#ffffff', transition: 'width 0.5s linear' }} />
          </div>
        </div>

        <input
          ref={folderInputRef}
          type="file"
          multiple
          accept="image/*"
          webkitdirectory=""
          style={{ display: 'none' }}
          onChange={(e) => void handleFolderUpload(e.target.files)}
        />
      </div>
    );
  }

  const isDark = settings.sleepScreen === 'dark';

  return (
    <div
      onClick={onWake}
      style={{
        flex: 1,
        background: isDark ? '#0e1015' : '#f3f5fa',
        color: isDark ? '#f4f6fb' : '#111318',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
        textAlign: 'center',
        cursor: 'pointer',
        gap: 18,
      }}
    >
      {settings.sleepScreen === 'cover' && recentBook?.coverImage ? (
        <img
          src={recentBook.coverImage}
          alt={recentBook.title}
          style={{
            maxWidth: '78%',
            maxHeight: '58%',
            objectFit: 'contain',
            borderRadius: 18,
            boxShadow: '0 16px 40px rgba(0,0,0,0.22)',
          }}
        />
      ) : (
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 24,
            border: '2px solid currentColor',
            display: 'grid',
            placeItems: 'center',
            fontSize: 28,
            fontWeight: 900,
          }}
        >
          CM
        </div>
      )}

      <div>
        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.72 }}>
          {almanac.weekdayVi}, {almanac.gregFullVi} · {almanac.lunarShortVi}
        </div>
        {recentBook && (
          <div style={{ fontSize: 21, fontWeight: 700, marginTop: 8 }}>{recentBook.title}</div>
        )}
        {progress && (
          <div style={{ fontSize: 13, marginTop: 4, opacity: 0.8 }}>
            Reading progress: {progress.overallPercent}%
          </div>
        )}
      </div>

      <div
        style={{
          marginTop: 10,
          padding: '7px 16px',
          borderRadius: 999,
          border: '1px solid currentColor',
          fontSize: 11,
          fontWeight: 800,
        }}
      >
        Press Power (P) or Click to Wake
      </div>
    </div>
  );
};
