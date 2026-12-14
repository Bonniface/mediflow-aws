import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type ThemeMode = 'light' | 'dark';
export type TimeWindow = '12m' | '24m';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  timeWindow: TimeWindow;
  setTimeWindow: (window: TimeWindow) => void;
  lastUpdated: string | null;
  reportTimestamp: (iso: string) => void;
}

const THEME_STORAGE_KEY = 'mediflow-theme';

const AppContext = createContext<AppContextValue | undefined>(undefined);

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
  return 'light';
}

export function AppProvider({children}: {children: ReactNode}) {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('24m');
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const reportTimestamp = useCallback((iso: string) => {
    setLastUpdated((prev) => {
      if (!prev) return iso;
      return new Date(iso).getTime() > new Date(prev).getTime() ? iso : prev;
    });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      timeWindow,
      setTimeWindow,
      lastUpdated,
      reportTimestamp,
    }),
    [theme, toggleTheme, timeWindow, lastUpdated, reportTimestamp],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
