// A theme preference is local to this browser origin, never a learner record
// or a cross-device setting. A failed write remains usable in this document.
type Theme = 'light' | 'dark';
const key = 'theme';
const mediaQuery = '(prefers-color-scheme: dark)';
let sessionOverride: Theme | null = null;

function readPreference(): {available: true; theme: Theme | null} | {available: false} {
  try {
    const value = window.localStorage.getItem(key);
    return {available: true, theme: value === 'light' || value === 'dark' ? value : null};
  } catch {
    return {available: false};
  }
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (root.dataset.theme !== theme) root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
}

// Both navigation controls use exactly the same deliberate write path.
export function toggleSiteTheme(): boolean {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    window.localStorage.setItem(key, next);
    sessionOverride = null;
  } catch {
    // Keep the explicit choice even if the stored value is older or unreadable.
    sessionOverride = next;
  }
  return next === 'dark';
}

// Installed once by the persistent global navigation, not by each toggle.
export function observeSiteThemePreference() {
  const preference = window.matchMedia(mediaQuery);
  const systemTheme = (): Theme => preference.matches ? 'dark' : 'light';
  function sync() {
    const stored = readPreference();
    applyTheme(sessionOverride ?? (stored.available ? stored.theme : null) ?? systemTheme());
  }
  function storageChanged(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    try {
      if (event.storageArea !== window.localStorage) return;
    } catch { return; }
    // Re-read the current value rather than replaying an older notification.
    // An unrelated storage event, or a failed read, must not undo a local choice.
    const stored = readPreference();
    if (!stored.available) return;
    sessionOverride = null;
    applyTheme(stored.theme ?? systemTheme());
  }
  sync();
  preference.addEventListener('change', sync);
  window.addEventListener('storage', storageChanged);
  window.addEventListener('pageshow', sync);
  return () => {
    preference.removeEventListener('change', sync);
    window.removeEventListener('storage', storageChanged);
    window.removeEventListener('pageshow', sync);
  };
}
