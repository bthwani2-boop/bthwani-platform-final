/**
 * BThwani Design System Theme
 *
 * نقطة دخول موحدة لجميع tokens النظام
 * تصدير جميع أنظمة التصميم (colors, typography, spacing)
 */

export * from './colors';
export * from './typography';
export * from './spacing';

// Re-export with convenient names
export { colors } from './colors';
export { typography } from './typography';
export { designSpacing as spacing } from './spacing';

// Default theme object
export const theme = {
  colors,
  typography,
  spacing: designSpacing,
};

// Type definitions for theme usage
export type Theme = typeof theme;
export type Colors = typeof colors;
export type Typography = typeof typography;
export type Spacing = typeof designSpacing;
