/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './screens/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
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
        surface: {
          light: '#FFFFFF',
          dark: '#1A1A2E',
        },
        background: {
          light: '#F8FAFC',
          dark: '#0F0F1A',
        },
        text: {
          primary: { light: '#0F172A', dark: '#F1F5F9' },
          secondary: { light: '#64748B', dark: '#94A3B8' },
        },
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
        border: { light: '#E2E8F0', dark: '#2D2D44' },
      },
      borderRadius: {
        card: '16px',
        button: '12px',
        input: '12px',
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
