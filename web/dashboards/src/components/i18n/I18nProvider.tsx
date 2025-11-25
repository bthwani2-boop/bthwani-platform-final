/**
 * i18n Provider - Client Component
 * Initialize i18next for client-side components
 */

'use client';

import { useEffect } from 'react';
import '@/i18n';

interface I18nProviderProps {
  children: React.ReactNode;
  locale?: string;
}

export function I18nProvider({ children, locale = 'ar' }: I18nProviderProps) {
  useEffect(() => {
    // i18next is initialized in the imported file
    // This component just ensures it's loaded on the client
    if (typeof window !== 'undefined') {
      const i18n = require('@/i18n').default;
      if (i18n && locale) {
        i18n.changeLanguage(locale);
      }
    }
  }, [locale]);

  return <>{children}</>;
}

