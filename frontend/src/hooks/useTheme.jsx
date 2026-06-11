import { createContext, useContext, useEffect } from 'react';

const ThemeContext = createContext({ theme: 'light' });

export function ThemeProvider({ children }) {
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    try { localStorage.removeItem('feedai-theme'); } catch { /* ignore */ }
  }, []);
  return <ThemeContext.Provider value={{ theme: 'light' }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
