/** @type {import('tailwindcss').Config} */
const { tokens } = require('./src/lib/tokens');

module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    '../../apps/**/*.{js,jsx,ts,tsx}',
    '../../web/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          main: tokens.colors.primary.main,
          soft: tokens.colors.primary.soft,
          strong: tokens.colors.primary.strong,
          'onPrimary': tokens.colors.primary.onPrimary,
        },
        secondary: {
          main: tokens.colors.secondary.main,
          soft: tokens.colors.secondary.soft,
          strong: tokens.colors.secondary.strong,
          'onSecondary': tokens.colors.secondary.onSecondary,
        },
        accent: {
          main: tokens.colors.accent.main,
          soft: tokens.colors.accent.soft,
          strong: tokens.colors.accent.strong,
          'onAccent': tokens.colors.accent.onAccent,
        },
        neutral: tokens.colors.neutral,
        semantic: tokens.colors.semantic,
        background: tokens.colors.background,
        text: tokens.colors.text,
      },
      fontFamily: {
        arabic: tokens.typography.fontFamilies.ar,
        english: tokens.typography.fontFamilies.en,
      },
      fontSize: Object.fromEntries(
        Object.entries(tokens.typography.fontSizes).map(([key, value]) => [
          key,
          [`${value}px`, { lineHeight: tokens.typography.lineHeights.normal }],
        ])
      ),
      fontWeight: tokens.typography.fontWeights,
      spacing: Object.fromEntries(
        Object.entries(tokens.spacing).map(([key, value]) => [key, `${value}px`])
      ),
      borderRadius: Object.fromEntries(
        Object.entries(tokens.borderRadius).map(([key, value]) => [key, `${value}px`])
      ),
      boxShadow: tokens.shadows,
      transitionDuration: {
        fast: tokens.transitions.fast.split(' ')[0],
        normal: tokens.transitions.normal.split(' ')[0],
        slow: tokens.transitions.slow.split(' ')[0],
      },
      animation: {
        'spin-slow': 'spin 1.5s linear infinite',
      },
    },
  },
  plugins: [],
};
