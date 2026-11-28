import { CrossPointSettings } from '../types';

const audioCache: Partial<Record<'tap' | 'select', HTMLAudioElement>> = {};

export function playFeedbackSound(
  kind: 'tap' | 'select',
  level: CrossPointSettings['soundFeedback']
): void {
  if (level === 'off') return;
  try {
    const volume = level === 'low' ? 0.25 : level === 'medium' ? 0.55 : 0.9;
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
