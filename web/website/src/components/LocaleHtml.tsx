'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';

export default function LocaleHtml() {
  const locale = useLocale();

  useEffect(() => {
    // Update HTML lang and dir attributes based on locale
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    }
  }, [locale]);

  return null;
}

