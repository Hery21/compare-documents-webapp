const KEY = 'compare-document:theme';

export const otherTheme = (theme) => (theme === 'dark' ? 'light' : 'dark');

/** The chosen theme, or the device's when none is chosen or storage is blocked. */
export function readTheme(storage, deviceIsDark) {
  let chosen;
  try {
    chosen = storage.getItem(KEY);
  } catch {
    // Blocked storage: fall through to the device setting.
  }
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return deviceIsDark ? 'dark' : 'light';
}

export function saveTheme(storage, theme) {
  try {
    storage.setItem(KEY, theme);
  } catch {
    // The theme still applies until the page is closed.
  }
}
