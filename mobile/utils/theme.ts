export const Colors = {
  primary: {
    50: '#EEF2FF',
    100: '#E0E7FF',
    200: '#C7D2FE',
    300: '#A5B4FC',
    400: '#818CF8',
    500: '#6366F1',
    600: '#4F46E5',
    700: '#4338CA',
    800: '#3730A3',
    900: '#312E81',
  },
  light: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    text: '#0F172A',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    card: '#FFFFFF',
    tabBar: '#FFFFFF',
    input: '#F1F5F9',
  },
  dark: {
    background: '#0F0F1A',
    surface: '#1A1A2E',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    border: '#2D2D44',
    card: '#1A1A2E',
    tabBar: '#1A1A2E',
    input: '#2D2D44',
  },
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const FontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export type ThemeMode = 'light' | 'dark';

export interface Theme {
  mode: ThemeMode;
  colors: {
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    card: string;
    tabBar: string;
    input: string;
    primary: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
}

export function getTheme(mode: ThemeMode): Theme {
  const palette = mode === 'dark' ? Colors.dark : Colors.light;
  return {
    mode,
    colors: {
      ...palette,
      primary: Colors.primary[600],
      success: Colors.success,
      warning: Colors.warning,
      error: Colors.error,
      info: Colors.info,
    },
  };
}
