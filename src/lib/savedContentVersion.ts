export function compareSavedContentVersion(saved?: number | null, opened?: number | null) {
  if (typeof saved !== 'number' || !Number.isSafeInteger(saved) || saved < 1
      || typeof opened !== 'number' || !Number.isSafeInteger(opened) || opened < 1) return 'unknown';
  if (opened > saved) return 'opened-newer';
  if (opened < saved) return 'opened-older';
  return 'same';
}
