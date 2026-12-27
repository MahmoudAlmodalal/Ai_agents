export const DEMO_PHASE_END_SECONDS = [25, 95, 150, 180] as const;
export const DEMO_DURATION_MS = DEMO_PHASE_END_SECONDS[3] * 1000;

export function formatDemoSeconds(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

export const DEMO_TIME_RANGES = DEMO_PHASE_END_SECONDS.map((end, index) =>
  formatDemoSeconds(DEMO_PHASE_END_SECONDS[index - 1] ?? 0) + '–' + formatDemoSeconds(end),
);
