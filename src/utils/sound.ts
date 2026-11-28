import { CrossPointSettings } from '../types';

const audioCache: Partial<Record<'tap' | 'select', HTMLAudioElement>> = {};

export function playFeedbackSound(
  kind: 'tap' | 'select',
  level: CrossPointSettings['soundFeedback'],
  volumePercent?: number
): void {
  if (level === 'off' || volumePercent === 0) return;
  try {
    const levelMult = level === 'low' ? 0.35 : level === 'medium' ? 0.65 : 1;
    const pctMult =
      typeof volumePercent === 'number'
        ? Math.max(0, Math.min(1, volumePercent / 100))
        : 0.7;
    const volume = Math.max(0, Math.min(1, levelMult * pctMult));
    if (volume <= 0) return;
    let audio = audioCache[kind];
    if (!audio) {
      audio = new Audio(`/assets/${kind}.wav`);
      audioCache[kind] = audio;
    }
    audio.volume = volume;
    audio.currentTime = 0;
    void audio.play().catch(() => {
      // Ignore autoplay restrictions before first user interaction
    });
  } catch {
    // Audio unavailable in headless environments
  }
}
