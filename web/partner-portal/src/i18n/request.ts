/**
 * next-intl Request Configuration for Partner Portal
 * 
 * This file is required by next-intl v4 to load translations.
 * It must be located at: src/i18n/request.ts
 */

import { getRequestConfig } from 'next-intl/server';

// Supported locales
export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ar';

export default getRequestConfig(async ({ locale }) => {
  // Validate and normalize locale - use default if invalid
  const normalizedLocale = locales.includes(locale as Locale) 
    ? (locale as Locale) 
    : defaultLocale;

  // Load messages from partner-portal-specific files
  const portalMessages = await import(`../messages/${normalizedLocale}.json`);
  
  let messages = { ...portalMessages.default };
  
  // Try to load shared messages (optional)
  try {
    const sharedMessages = await import(`../../../../shared/i18n/${normalizedLocale}/ui-help.json`);
    messages = { ...sharedMessages.default, ...messages };
  } catch (error) {
    // Shared messages are optional
  }

  return {
    locale: normalizedLocale,
    messages,
    // RTL support
    direction: normalizedLocale === 'ar' ? 'rtl' : 'ltr',
    // Timezone
    timeZone: 'Asia/Aden',
  };
});



