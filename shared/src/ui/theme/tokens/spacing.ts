/**
 * BThwani Design System - Spacing Scale (SSoT)
 *
 * Single Source of Truth for all spacing values across the platform.
 * This scale is used by:
 * - React Native (inline styles)
 * - Web/Tailwind (CSS classes)
 * - Design tokens
 *
 * All spacing values must derive from this scale.
 */

export const SPACING_SCALE: Record<string, number> = {
  // Zero spacing
  'space-0': 0,

  // Small increments (4px base)
  'space-1': 4,    // 4px - minimal touch targets
  'space-2': 8,    // 8px - small gaps, minimal padding
  'space-3': 12,   // 12px - component internal spacing
  'space-4': 16,   // 16px - standard padding, button content

  // Medium increments (4px steps)
  'space-5': 20,   // 20px - card content spacing
  'space-6': 24,   // 24px - screen padding, section spacing
  'space-7': 28,   // 28px - medium gaps
  'space-8': 32,   // 32px - large padding, container spacing

  // Large increments (8px steps)
  'space-9': 36,   // 36px - special cases
  'space-10': 40,  // 40px - modal content
  'space-11': 44,  // 44px - minimum touch targets (iOS)
  'space-12': 48,  // 48px - recommended touch targets (Android)

  // Extra large increments (16px steps)
  'space-13': 52,  // 52px - special spacing
  'space-14': 56,  // 56px - large headers
  'space-15': 60,  // 60px - hero sections
  'space-16': 64,   // 64px - maximum spacing

  // Special touch targets
  'touch-min': 44,    // iOS minimum touch target
  'touch-rec': 48,    // Android recommended touch target
  'touch-comfort': 52, // Comfortable touch target
};

// Semantic spacing mappings (commonly used combinations)
export const SEMANTIC_SPACING = {
  // Layout spacing
  pagePadding: SPACING_SCALE['space-6'],     // 24px
  containerPadding: SPACING_SCALE['space-4'], // 16px
  sectionGap: SPACING_SCALE['space-8'],      // 32px

  // Component spacing
  componentGap: SPACING_SCALE['space-4'],    // 16px
  elementGap: SPACING_SCALE['space-2'],      // 8px

  // Card spacing
  cardPadding: SPACING_SCALE['space-4'],     // 16px
  cardGap: SPACING_SCALE['space-3'],         // 12px

  // Button spacing
  buttonPaddingHorizontal: SPACING_SCALE['space-4'], // 16px
  buttonPaddingVertical: SPACING_SCALE['space-3'],   // 12px
  buttonGap: SPACING_SCALE['space-2'],               // 8px

  // Input spacing
  inputPaddingHorizontal: SPACING_SCALE['space-3'],  // 12px
  inputPaddingVertical: SPACING_SCALE['space-4'],    // 16px

  // Modal spacing
  modalPadding: SPACING_SCALE['space-6'],            // 24px
  modalHeaderPadding: SPACING_SCALE['space-4'],      // 16px

  // List spacing
  listItemPadding: SPACING_SCALE['space-4'],         // 16px
  listItemGap: SPACING_SCALE['space-1'],             // 4px

  // Typography spacing
  textLineGap: SPACING_SCALE['space-1'],              // 4px between text lines
  headingMarginBottom: SPACING_SCALE['space-2'],     // 8px below headings

  // Icon spacing
  iconSize: SPACING_SCALE['space-4'],                // 16px base icon size
  iconGap: SPACING_SCALE['space-2'],                 // 8px gap around icons
};

// Export the base scale as default
export default SPACING_SCALE;
