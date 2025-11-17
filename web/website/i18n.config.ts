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

  return {
    messages: {
      ...(await import(`../../shared/i18n/${locale}/ui-help.json`)).default,
      ...(await import(`./src/messages/${locale}.json`)).default,
    },
    // RTL support
    direction: locale === 'ar' ? 'rtl' : 'ltr',
    // Timezone
    timeZone: 'Asia/Aden',
  };
});

