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

export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ar';

export default getRequestConfig(async ({ locale }) => {
  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  try {
    const sharedMessages = (await import(`../../../shared/i18n/${locale}/ui-help.json`)).default || {};
    const localMessages = (await import(`../messages/${locale}.json`)).default || {};
    
    return {
      messages: {
        ...sharedMessages,
        ...localMessages,
      },
      // RTL support
      direction: locale === 'ar' ? 'rtl' : 'ltr',
      // Timezone
      timeZone: 'Asia/Aden',
    };
  } catch (error) {
    console.error(`Error loading messages for locale ${locale}:`, error);
    // Fallback to local messages only
    try {
      const localMessages = (await import(`../messages/${locale}.json`)).default || {};
      return {
        messages: localMessages,
        direction: locale === 'ar' ? 'rtl' : 'ltr',
        timeZone: 'Asia/Aden',
      };
    } catch (fallbackError) {
      console.error(`Error loading fallback messages for locale ${locale}:`, fallbackError);
      return {
        messages: {},
        direction: locale === 'ar' ? 'rtl' : 'ltr',
        timeZone: 'Asia/Aden',
      };
    }
  }
});

