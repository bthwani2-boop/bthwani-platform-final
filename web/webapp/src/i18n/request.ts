/**
 * next-intl Request Configuration
 * 
 * This file is required by next-intl v3 to load translations.
 * It must be located at: src/i18n/request.ts
 */

import { getRequestConfig } from 'next-intl/server';

// Supported locales
export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ar';

export default getRequestConfig(async ({ locale }) => {
  // Validate and normalize locale - use default if invalid
  // Note: notFound() cannot be used in root layout, so we fallback to default
  const normalizedLocale = locales.includes(locale as Locale) 
    ? (locale as Locale) 
    : defaultLocale;

  // Load messages from webapp-specific files (required)
  // Note: Shared messages from ../../shared/i18n are loaded separately if needed
  const webappMessages = await import(`../messages/${normalizedLocale}.json`);
  
  let messages = { ...webappMessages.default };
  
  // Try to load shared messages (optional - may not be accessible from this path)
  try {
    // Attempt to load shared messages from project root
    // This path may not work in all Next.js configurations
    const sharedMessages = await import(`../../../../shared/i18n/${normalizedLocale}/ui-help.json`);
    messages = { ...sharedMessages.default, ...messages };
  } catch (error) {
    // Shared messages are optional, continue without them
    // This is expected if the path is not accessible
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

