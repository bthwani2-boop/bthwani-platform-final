/**
 * BThwani Design System Spacing
 *
 * نظام توحيد المسافات والأبعاد
 * يربط بين tokens THEME_TOKENS واستخدامها في React Native
 */

import tokens from '../../../../designsystem/THEME_TOKENS.json';

// Spacing scale from SSoT (converted from rem to px for React Native)
import { SPACING_SCALE, SEMANTIC_SPACING } from './tokens/spacing';

export const spacing = {
  0: SPACING_SCALE['space-0'],      // 0
  1: SPACING_SCALE['space-1'],      // 4px
  2: SPACING_SCALE['space-2'],      // 8px
  3: SPACING_SCALE['space-3'],      // 12px
  4: SPACING_SCALE['space-4'],      // 16px
  5: SPACING_SCALE['space-5'],      // 20px
  6: SPACING_SCALE['space-6'],      // 24px
  8: SPACING_SCALE['space-8'],      // 32px
  10: SPACING_SCALE['space-10'],    // 40px
  12: SPACING_SCALE['space-12'],    // 48px
  16: SPACING_SCALE['space-16'],    // 64px
  20: SPACING_SCALE['space-13'],    // 52px (extended)
  24: SPACING_SCALE['space-15'],    // 60px (extended)
};

// Border radius (imported from separate file for better organization)
export { borderRadius, borderRadiusPresets, shapes, cornerRadius, designBorderRadius } from './border-radius';

// Shadows (imported from separate file for better organization)
export { shadows, shadowPresets, shadowUtils, designShadows } from './shadows';

// Layout spacing presets from SSoT (commonly used combinations)
export const layoutSpacing = {
  // Page padding
  pagePadding: SEMANTIC_SPACING.pagePadding,

  // Component spacing
  componentGap: SEMANTIC_SPACING.componentGap,
  sectionGap: SEMANTIC_SPACING.sectionGap,

  // Card padding
  cardPadding: SEMANTIC_SPACING.cardPadding,
  cardPaddingLarge: SEMANTIC_SPACING.modalPadding,

  // Button padding
  buttonPaddingHorizontal: SEMANTIC_SPACING.buttonPaddingHorizontal,
  buttonPaddingVertical: SEMANTIC_SPACING.buttonPaddingVertical,
  buttonSmallPaddingHorizontal: SPACING_SCALE['space-3'], // 12px
  buttonSmallPaddingVertical: SPACING_SCALE['space-2'],   // 8px

  // Input padding
  inputPaddingHorizontal: SEMANTIC_SPACING.inputPaddingHorizontal,
  inputPaddingVertical: SEMANTIC_SPACING.inputPaddingVertical,

  // Modal spacing
  modalPadding: SEMANTIC_SPACING.modalPadding,
  modalHeaderPadding: SEMANTIC_SPACING.modalHeaderPadding,

  // List item spacing
  listItemGap: SEMANTIC_SPACING.listItemGap,
  listItemPadding: SEMANTIC_SPACING.listItemPadding,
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
