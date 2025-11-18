/**
 * i18n Configuration for Website (bthwani.com)
 *
 * Uses next-intl for internationalization with:
 * - Routing: /ar and /en subpaths
 * - Default: Arabic (RTL)
 * - Fallback: English (LTR)
 */

import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';
import { isValidLocale, normalizeLocale, getLocaleDirection } from '../lib/guards/locale.guard';

export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ar';

export default getRequestConfig(async ({ requestLocale }) => {
  // Get locale from request
  const locale = await requestLocale;

  // Guard: Validate that the incoming `locale` parameter is valid
  if (!isValidLocale(locale)) {
    notFound();
  }

  // Guard: Normalize locale (shouldn't be needed, but safety check)
  const normalizedLocale = normalizeLocale(locale, defaultLocale);

  try {
    // Guard: Safe import with error handling
    const localMessages = (await import(`../messages/${normalizedLocale}.json`)).default || {};

    // Guard: Validate messages structure
    if (!localMessages || typeof localMessages !== 'object') {
      console.warn(`Invalid messages structure for locale ${normalizedLocale}`);
    }

    return {
      locale: normalizedLocale,
      messages: localMessages,
      // RTL support (using guard)
      direction: getLocaleDirection(normalizedLocale),
      // Timezone
      timeZone: 'Asia/Aden',
    };
  } catch (error) {
    // Guard: Error handling with fallback
    console.error(`Error loading messages for locale ${normalizedLocale}:`, error);
    return {
      locale: normalizedLocale,
      messages: {},
      direction: getLocaleDirection(normalizedLocale),
      timeZone: 'Asia/Aden',
    };
  }
});
