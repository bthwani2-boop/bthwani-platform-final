/**
 * BThwani Design System Colors
 *
 * مركزي لربط tokens نظام التصميم بالكود
 * يستورد من THEME_TOKENS.json ويعيد تصدير بأسماء سهلة الاستخدام
 */

import tokens from '../../../../designsystem/THEME_TOKENS.json';

// Primary colors (الهوية الرئيسية)
export const primary = {
  main: tokens.colors.primary.main,
  soft: tokens.colors.primary.soft,
  strong: tokens.colors.primary.strong,
  onPrimary: tokens.colors.primary.onPrimary,
};

// Secondary colors (البرتقالي)
export const secondary = {
  main: tokens.colors.secondary.main,
  soft: tokens.colors.secondary.soft,
  strong: tokens.colors.secondary.strong,
  onSecondary: tokens.colors.secondary.onSecondary,
};

// Accent colors
export const accent = {
  main: tokens.colors.accent.main,
  soft: tokens.colors.accent.soft,
  strong: tokens.colors.accent.strong,
  onAccent: tokens.colors.accent.onAccent,
  purple: '#9C27B0', // بنفسجي قوي
  gold: '#FFD700', // ذهبي للتمييز
};

// Neutral colors (الرماديات)
export const neutral = {
  50: tokens.colors.neutral['50'],
  100: tokens.colors.neutral['100'],
  200: tokens.colors.neutral['200'],
  300: tokens.colors.neutral['300'],
  400: tokens.colors.neutral['400'],
  500: tokens.colors.neutral['500'],
  600: tokens.colors.neutral['600'],
  700: tokens.colors.neutral['700'],
  800: tokens.colors.neutral['800'],
  900: tokens.colors.neutral['900'],

  // Aliases for common usage
  background: tokens.colors.neutral['100'], // #f5f5f5
  backgroundAlt: tokens.colors.neutral['50'], // #f9f9f9
  surface: tokens.colors.neutral['200'], // #f0f0f0
  border: tokens.colors.neutral['300'], // #ddd
  muted: tokens.colors.neutral['400'], // #999999
  textSubtle: tokens.colors.neutral['600'], // #666
  text: tokens.colors.neutral['700'], // #333
};

// Semantic colors (حالات النظام)
export const semantic = {
  success: tokens.colors.semantic.success,
  warning: '#856404', // نص تحذير
  error: '#FF4444', // لون خطأ
  info: tokens.colors.semantic.info,

  // Surface variants
  successSurface: '#E8F5E9', // خلفية ناعمة للنجاح
  errorSurface: '#FFEBEE', // خلفية ناعمة للخطأ
  warningSurface: '#FFF3CD', // خلفية ناعمة للتحذير
  infoSurface: tokens.colors.primary.surface, // خلفية ناعمة للمعلومات
};

// Background colors
export const background = {
  primary: tokens.colors.background.primary,
  secondary: tokens.colors.background.secondary,
};

// Text colors
export const text = {
  primary: tokens.colors.text.primary,
  secondary: tokens.colors.text.secondary,
  muted: tokens.colors.text.muted,
};

// Legacy color mapping (للترحيل من الألوان القديمة)
export const legacy = {
  // Old primary blue → new primary
  oldPrimary: primary.main,

  // Old backgrounds → new neutrals
  oldBackground: neutral.background,
  oldBackgroundAlt: neutral.backgroundAlt,

  // Old text colors → new text
  oldTextSecondary: neutral.muted,
  oldTextSubtle: neutral.textSubtle,

  // Old states → new semantic
  oldSuccess: semantic.success,
  oldError: semantic.error,
  oldWarning: semantic.warning,
};

// Main colors object for easy import
export const colors = {
  primary,
  secondary,
  accent,
  neutral,
  semantic,
  background,
  text,
  legacy,
};

export default colors;
