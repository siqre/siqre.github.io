import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type ThemeId = 'indigo' | 'crimson' | 'emerald';
const STORAGE_KEY = 'siqre:theme';
const ORDER: ThemeId[] = ['indigo', 'crimson', 'emerald'];
const THEME_COLOR: Record<ThemeId, string> = { indigo: '#04030A', crimson: '#050505', emerald: '#030806' };

interface ThemeContextValue { theme: ThemeId; setTheme: (theme: ThemeId) => void; cycleTheme: () => void; }
const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStored(): ThemeId {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'indigo' || raw === 'crimson' || raw === 'emerald') return raw;
  } catch { /* noop */ }
  return 'indigo';
}

export function ThemeProvider({ children }: { children: ReactNode }): JSX.Element {
  const [theme, setThemeState] = useState<ThemeId>(readStored);

  const apply = useCallback((next: ThemeId): void => {
    const root = document.documentElement;
    const commit = (): void => {
      if (next === 'indigo') root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', next);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', THEME_COLOR[next]);
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (typeof doc.startViewTransition === 'function') doc.startViewTransition(commit);
    else commit();
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch { /* noop */ }
  }, []);

  useEffect(() => { apply(theme); }, [theme, apply]);

  const setTheme = useCallback((next: ThemeId): void => setThemeState(next), []);
  const cycleTheme = useCallback((): void => { setThemeState((c) => ORDER[(ORDER.indexOf(c) + 1) % ORDER.length]); }, []);

  const value = useMemo<ThemeContextValue>(() => ({ theme, setTheme, cycleTheme }), [theme, setTheme, cycleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme должен вызываться внутри ThemeProvider');
  return ctx;
}