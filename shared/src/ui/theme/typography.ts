// shared/src/ui/theme/typography.ts

import tokens from '../../../../designsystem/THEME_TOKENS.json';

export interface TextVariant {
  fontSize: number;
  lineHeight: number;
  fontWeight: number | string;
  fontFamily?: string;
}

export const typography = {
  // Font families
  fontFamilies: {
    arabic: tokens.typography.fontFamilies.arabic,
    english: tokens.typography.fontFamilies.english,
  },

  // Text variants for different use cases
  textVariants: {
    // عناوين كبيرة (شاشات رئيسية، أرقام رصيد، إلخ)
    displayLg: {
      fontSize: 32,
      lineHeight: 38,
      fontWeight: tokens.typography.fontWeights.bold,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },
    displayMd: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: tokens.typography.fontWeights.bold,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },
    displaySm: {
      fontSize: 24,
      lineHeight: 30,
      fontWeight: tokens.typography.fontWeights.semibold,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },

    // عناوين المستوى الثاني
    headingLg: {
      fontSize: 22,
      lineHeight: 28,
      fontWeight: tokens.typography.fontWeights.semibold,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },
    headingMd: {
      fontSize: 20,
      lineHeight: 26,
      fontWeight: tokens.typography.fontWeights.semibold,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },
    headingSm: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: tokens.typography.fontWeights.medium,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },

    // عناوين المستوى الثالث
    subheadingLg: {
      fontSize: 16,
      lineHeight: 22,
      fontWeight: tokens.typography.fontWeights.medium,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },
    subheadingMd: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: tokens.typography.fontWeights.medium,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },

    // نصوص عادية
    bodyLg: {
      fontSize: 16,
      lineHeight: 24,
      fontWeight: tokens.typography.fontWeights.normal,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },
    bodyMd: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: tokens.typography.fontWeights.normal,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },
    bodySm: {
      fontSize: 13,
      lineHeight: 18,
      fontWeight: tokens.typography.fontWeights.normal,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },

    // نص أصغر (الوصف، secondary text)
    caption: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: tokens.typography.fontWeights.normal,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },

    // نص صغير جداً (timestamps, badges, metadata)
    micro: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: tokens.typography.fontWeights.normal,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },

    // نصوص خاصة
    label: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: tokens.typography.fontWeights.medium,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },
    button: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: tokens.typography.fontWeights.medium,
      fontFamily: tokens.typography.fontFamilies.arabic[0],
    },
  } as const,
};