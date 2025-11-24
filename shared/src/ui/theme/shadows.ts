/**
 * BThwani Design System Shadows
 *
 * نظام توحيد الظلال والعمق البصري
 * يربط بين tokens THEME_TOKENS واستخدامها في React Native
 */

import tokens from '../../../../designsystem/THEME_TOKENS.json';

// Shadow scale (React Native shadow props)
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

// Common shadow presets for different use cases
export const shadowPresets = {
  // Cards and surfaces
  card: shadows.sm,          // Subtle shadow for cards
  cardElevated: shadows.base, // Slightly elevated cards
  cardRaised: shadows.md,    // Raised cards
  cardFloating: shadows.lg,  // Floating cards (modals, popovers)

  // Buttons
  button: shadows.sm,        // Standard button shadow
  buttonPressed: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 0,
  }, // Pressed button (minimal shadow)

  // Inputs and form elements
  input: shadows.sm,         // Input field shadow
  inputFocused: shadows.base, // Focused input shadow

  // Navigation and headers
  header: shadows.sm,        // App header shadow
  navbar: shadows.base,      // Navigation bar shadow
  tabbar: shadows.sm,        // Tab bar shadow

  // Overlays and modals
  modal: shadows.lg,         // Modal shadow
  popover: shadows.md,       // Popover shadow
  tooltip: shadows.base,     // Tooltip shadow
  dropdown: shadows.md,      // Dropdown menu shadow

  // Special effects
  glow: {
    shadowColor: '#0066CC',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  }, // Blue glow effect
  inner: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 0,
  }, // Inner shadow effect

  // Platform-specific shadows (iOS/Android)
  ios: {
    subtle: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.18,
      shadowRadius: 1,
      elevation: 1,
    },
    medium: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.22,
      shadowRadius: 2.22,
      elevation: 3,
    },
    heavy: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.30,
      shadowRadius: 4.65,
      elevation: 6,
    },
  },
  android: {
    subtle: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.20,
      shadowRadius: 1.41,
      elevation: 1,
    },
    medium: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.26,
      shadowRadius: 3.84,
      elevation: 4,
    },
    heavy: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.32,
      shadowRadius: 5.46,
      elevation: 8,
    },
  },
};

// Shadow utilities for programmatic use
export const shadowUtils = {
  // Combine multiple shadows
  combine: (...shadowObjects: any[]) => {
    return shadowObjects.reduce((combined, shadow) => ({
      ...combined,
      ...shadow,
    }), {});
  },

  // Create custom shadow
  create: (color: string = '#000000', offsetX: number = 0, offsetY: number = 4, opacity: number = 0.1, radius: number = 6, elevation: number = 4) => ({
    shadowColor: color,
    shadowOffset: { width: offsetX, height: offsetY },
    shadowOpacity: opacity,
    shadowRadius: radius,
    elevation,
  }),

  // Scale shadow intensity
  scale: (shadow: any, scale: number) => ({
    ...shadow,
    shadowOpacity: Math.min(shadow.shadowOpacity * scale, 1),
    shadowRadius: shadow.shadowRadius * scale,
    elevation: Math.round(shadow.elevation * scale),
  }),
};

// Main shadows object
export const designShadows = {
  shadows,
  shadowPresets,
  shadowUtils,
};

export default designShadows;
