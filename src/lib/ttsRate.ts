/* =========================================================================
 * Shared TTS playback speed: persisted in localStorage ('tts-rate') and read
 * by both narration surfaces (home player bar and topic-page reading tools).
 * Unknown or unavailable storage falls back to 1.0x.
 * ========================================================================= */

export const TTS_RATES: readonly number[] = [0.8, 1.0, 1.2, 1.5];
export const TTS_RATE_STORAGE_KEY = 'tts-rate';
export const DEFAULT_TTS_RATE = 1.0;

export function readStoredTtsRate(): number {
  if (typeof window === 'undefined') return DEFAULT_TTS_RATE;
  try {
    const stored = parseFloat(localStorage.getItem(TTS_RATE_STORAGE_KEY) ?? '');
    return TTS_RATES.includes(stored) ? stored : DEFAULT_TTS_RATE;
  } catch {
    return DEFAULT_TTS_RATE;
  }
}

export function storeTtsRate(rate: number): void {
  try {
    localStorage.setItem(TTS_RATE_STORAGE_KEY, String(rate));
  } catch {
    /* storage unavailable: keep the in-memory value only */
  }
}
