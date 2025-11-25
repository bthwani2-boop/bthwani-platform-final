/**
 * Locale Layout - Production Ready
 *
 * Layout لكل locale مع RTL support
 */

import React from 'react';
import { notFound } from 'next/navigation';
import { locales, defaultLocale, isValidLocale } from '../../i18n/config';
import { I18nProvider } from '../../components/i18n/I18nProvider';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Validate locale
  if (!isValidLocale(locale)) {
    notFound();
  }

  const isRTL = locale === 'ar';

  return (
    <html lang={locale} dir={isRTL ? 'rtl' : 'ltr'}>
      <body>
        <I18nProvider locale={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
