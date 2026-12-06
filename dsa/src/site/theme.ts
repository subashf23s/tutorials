export type Theme = 'light' | 'dark' | 'system';

const KEY = 'dsa-theme';
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : undefined;

function stored(): Theme {
  try {
    const value = localStorage.getItem(KEY);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch {
    /* storage can be unavailable */
  }
  return 'system';
}

export function currentTheme(): Theme {
  return stored();
}

export function applyTheme(theme: Theme = stored()): void {
  if (typeof document === 'undefined') return;
  const dark = theme === 'dark' || (theme === 'system' && Boolean(media?.matches));
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.dataset.theme = theme;
}

export function setTheme(theme: Theme): void {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* ignore */
  }
  applyTheme(theme);
}

export function nextTheme(theme: Theme = stored()): Theme {
  if (theme === 'light') return 'dark';
  if (theme === 'dark') return 'system';
  return 'light';
}

export function themeLabel(theme: Theme = stored()): string {
  return theme === 'system' ? 'Theme: system' : theme === 'dark' ? 'Theme: dark' : 'Theme: light';
}

if (media) {
  const onChange = (): void => {
    if (stored() === 'system') applyTheme('system');
  };
  if (typeof media.addEventListener === 'function') media.addEventListener('change', onChange);
  else media.addListener(onChange);
}
