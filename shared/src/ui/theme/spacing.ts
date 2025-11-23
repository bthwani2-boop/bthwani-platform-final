/**
 * BThwani Design System Spacing
 *
 * نظام توحيد المسافات والأبعاد
 * يربط بين tokens THEME_TOKENS واستخدامها في React Native
 */

import tokens from '../../../../designsystem/THEME_TOKENS.json';

// Spacing scale (converted from rem to px for React Native)
export const spacing = {
  0: 0,       // 0
  1: 4,       // 0.25rem
  2: 8,       // 0.5rem
  3: 12,      // 0.75rem
  4: 16,      // 1rem
  5: 20,      // 1.25rem
  6: 24,      // 1.5rem
  8: 32,      // 2rem
  10: 40,     // 2.5rem
  12: 48,     // 3rem
  16: 64,     // 4rem
  20: 80,     // 5rem
  24: 96,     // 6rem
};

// Border radius scale
export const borderRadius = {
  none: 0,
  sm: 2,      // 0.125rem
  base: 4,    // 0.25rem
  md: 6,      // 0.375rem
  lg: 8,      // 0.5rem
  xl: 12,     // 0.75rem
  '2xl': 16,  // 1rem
  full: 9999, // 9999px
};

// Shadows (React Native shadow props)
export const shadows = {
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    elevation: 12,
  },
};

// Layout spacing presets (commonly used combinations)
export const layoutSpacing = {
  // Page padding
  pagePadding: spacing[6], // 24px

  // Component spacing
  componentGap: spacing[4], // 16px
  sectionGap: spacing[8], // 32px

  // Card padding
  cardPadding: spacing[4], // 16px
  cardPaddingLarge: spacing[6], // 24px

  // Button padding
  buttonPaddingHorizontal: spacing[4], // 16px
  buttonPaddingVertical: spacing[3], // 12px
  buttonSmallPaddingHorizontal: spacing[3], // 12px
  buttonSmallPaddingVertical: spacing[2], // 8px

  // Input padding
  inputPaddingHorizontal: spacing[4], // 16px
  inputPaddingVertical: spacing[3], // 12px

  // Modal spacing
  modalPadding: spacing[6], // 24px
  modalHeaderPadding: spacing[4], // 16px

  // List item spacing
  listItemGap: spacing[3], // 12px
  listItemPadding: spacing[4], // 16px
};

// Icon sizes (commonly used icon dimensions)
export const iconSizes = {
  xs: spacing[3], // 12px
  sm: spacing[4], // 16px
  base: spacing[5], // 20px
  lg: spacing[6], // 24px
  xl: spacing[8], // 32px
  '2xl': spacing[10], // 40px
};

// Touch target minimum sizes (accessibility)
export const touchTargets = {
  minimum: 44, // iOS Human Interface Guidelines minimum
  recommended: 48, // Android Material Design recommended
  comfortable: spacing[12], // 48px - our standard
};

// Main spacing object
export const designSpacing = {
  spacing,
  borderRadius,
  shadows,
  layoutSpacing,
  iconSizes,
  touchTargets,
};

export default designSpacing;
