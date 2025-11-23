/**
 * BThwani Design System Typography
 *
 * نظام توحيد النصوص والخطوط
 * يربط بين tokens THEME_TOKENS واستخدامها في React Native
 */

import { TextStyle } from 'react-native';
import tokens from '../../../../designsystem/THEME_TOKENS.json';

// Font families
export const fontFamilies = {
  arabic: tokens.typography.fontFamilies.arabic,
  english: tokens.typography.fontFamilies.english,
};

// Font sizes (converted from rem to px for React Native)
export const fontSizes = {
  xs: 12,      // 0.75rem
  sm: 14,      // 0.875rem
  base: 16,    // 1rem
  lg: 18,      // 1.125rem
  xl: 20,      // 1.25rem
  '2xl': 24,   // 1.5rem
  '3xl': 30,   // 1.875rem
  '4xl': 36,   // 2.25rem
  '5xl': 48,   // 3rem
};

// Font weights
export const fontWeights = tokens.typography.fontWeights;

// Line heights (multipliers)
export const lineHeights = tokens.typography.lineHeights;

// Typography scale - predefined text styles (DSYS compliant)
export const textVariants = {
  // Display styles (large headings - wallets, balances, main screens)
  displayLg: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: 32,
    fontWeight: fontWeights.bold,
    lineHeight: 38,
  } as TextStyle,

  // Headline styles (main headings - screen titles, section headers)
  headingLg: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: 28,
    fontWeight: fontWeights.bold,
    lineHeight: 34,
  } as TextStyle,

  // Body styles (main content)
  bodyMd: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.base,
    fontWeight: fontWeights.normal,
    lineHeight: fontSizes.base * lineHeights.normal,
  } as TextStyle,

  bodySm: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: 13,
    fontWeight: fontWeights.normal,
    lineHeight: 18,
  } as TextStyle,

  // Caption styles (small text, metadata)
  captionXs: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: 11,
    fontWeight: fontWeights.normal,
    lineHeight: 14,
  } as TextStyle,

  // Micro text (timestamps, badges, chat bubbles)
  micro: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: 10,
    fontWeight: fontWeights.normal,
    lineHeight: 12,
  } as TextStyle,

  // Legacy variants (for compatibility)
  display1: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes['5xl'],
    fontWeight: fontWeights.bold,
    lineHeight: fontSizes['5xl'] * lineHeights.normal,
  } as TextStyle,

  display2: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes['4xl'],
    fontWeight: fontWeights.bold,
    lineHeight: fontSizes['4xl'] * lineHeights.normal,
  } as TextStyle,

  headline1: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.bold,
    lineHeight: fontSizes['3xl'] * lineHeights.normal,
  } as TextStyle,

  headline2: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
    lineHeight: fontSizes['2xl'] * lineHeights.normal,
  } as TextStyle,

  headline3: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.semibold,
    lineHeight: fontSizes.xl * lineHeights.normal,
  } as TextStyle,

  title1: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    lineHeight: fontSizes.lg * lineHeights.normal,
  } as TextStyle,

  title2: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    lineHeight: fontSizes.base * lineHeights.normal,
  } as TextStyle,

  body1: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.base,
    fontWeight: fontWeights.normal,
    lineHeight: fontSizes.base * lineHeights.normal,
  } as TextStyle,

  body2: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.normal,
    lineHeight: fontSizes.sm * lineHeights.normal,
  } as TextStyle,

  label1: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    lineHeight: fontSizes.sm * lineHeights.tight,
  } as TextStyle,

  label2: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    lineHeight: fontSizes.xs * lineHeights.tight,
  } as TextStyle,

  caption: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.normal,
    lineHeight: fontSizes.xs * lineHeights.tight,
  } as TextStyle,

  button: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    lineHeight: fontSizes.sm * lineHeights.tight,
  } as TextStyle,

  buttonSmall: {
    fontFamily: fontFamilies.arabic.join(', '),
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    lineHeight: fontSizes.xs * lineHeights.tight,
  } as TextStyle,
};

// RTL-aware typography utilities
export const getRTLTextAlign = (align?: 'left' | 'right' | 'center' | 'auto'): 'left' | 'right' | 'center' | 'auto' => {
  if (!align || align === 'center' || align === 'auto') return align;
  // In RTL context, left becomes right and vice versa
  return align === 'left' ? 'right' : 'left';
};

// Typography with color variants
export const getTextVariantWithColor = (
  variant: keyof typeof textVariants,
  color: string
): TextStyle => ({
  ...textVariants[variant],
  color,
});

// Main typography object
export const typography = {
  fontFamilies,
  fontSizes,
  fontWeights,
  lineHeights,
  textVariants,
  getRTLTextAlign,
  getTextVariantWithColor,
};

export default typography;
