/**
 * Locale Guards
 * Guards for locale validation and normalization
 */

export const SUPPORTED_LOCALES = ['ar', 'en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

/**
 * Guard to validate locale
 */
export function isValidLocale(locale: string | null | undefined): locale is SupportedLocale {
  if (!locale) {
    return false;
  }
  return SUPPORTED_LOCALES.includes(locale as SupportedLocale);
}

/**
 * Guard to normalize locale (with fallback)
 */
export function normalizeLocale(
  locale: string | null | undefined,
  fallback: SupportedLocale = 'ar',
): SupportedLocale {
  if (isValidLocale(locale)) {
    return locale;
  }
  return fallback;
}

/**
 * Guard to get locale direction
 */
export function getLocaleDirection(locale: SupportedLocale): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}
