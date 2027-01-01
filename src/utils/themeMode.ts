import { Schema } from 'effect';
import { useSyncExternalStore } from 'react';

export const ThemeMode = Schema.Literals(['dark', 'light', 'system']);
export type ThemeMode = typeof ThemeMode.Type;

const isThemeMode = Schema.is(ThemeMode);

const themeModeStorageKey = 'theme-mode';
const themeModeChangeEvent = 'theme-mode-change';
const prefersDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

const readThemeMode = (): ThemeMode => {
  const storedThemeMode = localStorage.getItem(themeModeStorageKey);

  return isThemeMode(storedThemeMode) ? storedThemeMode : 'system';
};

const applyThemeMode = (themeMode: ThemeMode) => {
  const isDark = themeMode === 'dark' || (themeMode === 'system' && prefersDarkQuery.matches);

  document.documentElement.classList.toggle('dark', isDark);
};

/** Applies the stored mode now and follows the OS preference while the mode is `system`. */
export const initThemeMode = () => {
  applyThemeMode(readThemeMode());
  prefersDarkQuery.addEventListener('change', () => {
    applyThemeMode(readThemeMode());
  });
};

const subscribe = (onChange: () => void) => {
  window.addEventListener(themeModeChangeEvent, onChange);

  return () => {
    window.removeEventListener(themeModeChangeEvent, onChange);
  };
};

const setThemeMode = (nextThemeMode: ThemeMode) => {
  localStorage.setItem(themeModeStorageKey, nextThemeMode);
  applyThemeMode(nextThemeMode);
  window.dispatchEvent(new Event(themeModeChangeEvent));
};

export const useThemeMode = () => {
  const themeMode = useSyncExternalStore(subscribe, readThemeMode);

  return { setThemeMode, themeMode };
};
