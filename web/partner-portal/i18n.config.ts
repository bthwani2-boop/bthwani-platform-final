/**
 * i18n Configuration for Partner Portal (partner.bthwani.com)
 *
 * Uses next-intl for internationalization with:
 * - Routing: /ar and /en subpaths
 * - Default: Arabic (RTL)
 * - Fallback: English (LTR)
 *
 * Note: The actual request config is in src/i18n/request.ts
 * This file only exports locale constants for use in middleware and layouts.
 */

export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ar';











