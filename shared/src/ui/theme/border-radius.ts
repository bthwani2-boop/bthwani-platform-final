/**
 * BThwani Design System Border Radius
 *
 * نظام توحيد الحواف الدائرية والأشكال الدائرية
 * يربط بين tokens THEME_TOKENS واستخدامها في React Native
 */

import tokens from '../../../../designsystem/THEME_TOKENS.json';

// Border radius scale (converted from rem to px for React Native)
export const borderRadius = {
  none: 0,       // 0
  sm: 2,         // 0.125rem
  base: 4,       // 0.25rem
  md: 6,         // 0.375rem
  lg: 8,         // 0.5rem
  xl: 12,        // 0.75rem
  '2xl': 16,     // 1rem
  full: 9999,    // 9999px
};

// Common border radius presets for different use cases
export const borderRadiusPresets = {
  // Buttons
  button: borderRadius.base,       // 4px - standard button
  buttonSmall: borderRadius.sm,    // 2px - small button
  buttonLarge: borderRadius.md,    // 6px - large button

  // Cards
  card: borderRadius.lg,           // 8px - standard card
  cardSmall: borderRadius.base,    // 4px - small card
  cardLarge: borderRadius.xl,      // 12px - large card

  // Inputs
  input: borderRadius.base,        // 4px - standard input
  inputSmall: borderRadius.sm,     // 2px - small input
  inputLarge: borderRadius.md,     // 6px - small input

  // Modals/Dialogs
  modal: borderRadius.lg,          // 8px - standard modal
  modalLarge: borderRadius.xl,     // 12px - large modal

  // Chips/Tags
  chip: borderRadius.full,         // 9999px - fully rounded chip
  chipSmall: borderRadius.base,    // 4px - small chip

  // Avatars
  avatar: borderRadius.full,       // 9999px - circular avatar
  avatarSmall: borderRadius.base,  // 4px - small avatar with slight rounding

  // Badges
  badge: borderRadius.full,        // 9999px - fully rounded badge
  badgeSmall: borderRadius.sm,     // 2px - small badge

  // Navigation
  navItem: borderRadius.base,      // 4px - navigation item
  tab: borderRadius.base,          // 4px - tab

  // Tooltips
  tooltip: borderRadius.sm,        // 2px - tooltip
  popover: borderRadius.base,      // 4px - popover

  // Special cases
  none: borderRadius.none,         // 0px - sharp corners
  pill: borderRadius.full,         // 9999px - pill shape
  circle: borderRadius.full,       // 9999px - perfect circle
};

// Shape utilities for common patterns
export const shapes = {
  // Rounded shapes
  rounded: borderRadius.base,      // Standard rounded
  roundedSmall: borderRadius.sm,   // Small rounded
  roundedLarge: borderRadius.lg,   // Large rounded
  roundedExtra: borderRadius.xl,   // Extra rounded
  roundedMax: borderRadius['2xl'], // Maximum rounded

  // Special shapes
  pill: borderRadius.full,         // Pill shape (horizontal)
  circle: borderRadius.full,       // Perfect circle
  square: borderRadius.none,       // Square corners
};

// Border radius combinations for different corners
export const cornerRadius = {
  // Individual corners
  topLeft: borderRadius.base,
  topRight: borderRadius.base,
  bottomLeft: borderRadius.base,
  bottomRight: borderRadius.base,

  // Corner combinations
  top: {
    left: borderRadius.base,
    right: borderRadius.base,
  },
  bottom: {
    left: borderRadius.base,
    right: borderRadius.base,
  },
  left: {
    top: borderRadius.base,
    bottom: borderRadius.base,
  },
  right: {
    top: borderRadius.base,
    bottom: borderRadius.base,
  },

  // Complex combinations
  topRounded: {
    borderTopLeftRadius: borderRadius.base,
    borderTopRightRadius: borderRadius.base,
  },
  bottomRounded: {
    borderBottomLeftRadius: borderRadius.base,
    borderBottomRightRadius: borderRadius.base,
  },
  leftRounded: {
    borderTopLeftRadius: borderRadius.base,
    borderBottomLeftRadius: borderRadius.base,
  },
  rightRounded: {
    borderTopRightRadius: borderRadius.base,
    borderBottomRightRadius: borderRadius.base,
  },
};

// Main border radius object
export const designBorderRadius = {
  borderRadius,
  borderRadiusPresets,
  shapes,
  cornerRadius,
};

export default designBorderRadius;
