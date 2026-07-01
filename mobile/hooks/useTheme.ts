import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { useThemeStore } from '@/store';
import type { ThemeMode } from '@/utils/theme';

export function useTheme() {
  const systemScheme = useColorScheme();
  const { mode, theme, setMode, toggleMode } = useThemeStore();

  useEffect(() => {
    if (systemScheme) {
      setMode(systemScheme as ThemeMode);
    }
  }, [systemScheme, setMode]);

  return { theme, mode, setMode, toggleMode, isDark: mode === 'dark' };
}

export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
