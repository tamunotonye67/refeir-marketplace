import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeMode = 'dark' | 'light';
export type ThemePreference = 'auto' | 'light' | 'dark';

interface ThemeContextType {
  theme: ThemeMode;
  themePreference: ThemePreference;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setThemePreference: (pref: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getSystemTheme(): ThemeMode {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themePreference, setThemePrefState] = useState<ThemePreference>(() => {
    const savedPref = localStorage.getItem('refeir_theme_pref') as ThemePreference | null;
    if (savedPref === 'auto' || savedPref === 'light' || savedPref === 'dark') return savedPref;
    const saved = localStorage.getItem('refeir_theme') as ThemeMode | null;
    if (saved === 'light' || saved === 'dark') return saved;
    return 'light';
  });

  const [systemTheme, setSystemTheme] = useState<ThemeMode>(getSystemTheme);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => setSystemTheme(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const theme: ThemeMode = themePreference === 'auto' ? systemTheme : themePreference;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('refeir_theme', theme);
    localStorage.setItem('refeir_theme_pref', themePreference);
  }, [theme, themePreference]);

  const toggleTheme = () => {
    setThemePrefState(theme === 'dark' ? 'light' : 'dark');
  };

  const setTheme = (newTheme: ThemeMode) => {
    setThemePrefState(newTheme);
  };

  const setThemePreference = (pref: ThemePreference) => {
    setThemePrefState(pref);
  };

  return (
    <ThemeContext.Provider
      value={{ theme, themePreference, toggleTheme, setTheme, setThemePreference }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

const defaultThemeContext: ThemeContextType = {
  theme: 'light',
  themePreference: 'light',
  toggleTheme: () => {},
  setTheme: () => {},
  setThemePreference: () => {}
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  return context || defaultThemeContext;
};
