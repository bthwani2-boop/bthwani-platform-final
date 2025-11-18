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

      // Load fonts based on locale
      if (locale === 'ar') {
        const link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = 'https://fonts.googleapis.com';
        document.head.appendChild(link);

        const link2 = document.createElement('link');
        link2.rel = 'preconnect';
        link2.href = 'https://fonts.gstatic.com';
        link2.crossOrigin = 'anonymous';
        document.head.appendChild(link2);

        const link3 = document.createElement('link');
        link3.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap';
        link3.rel = 'stylesheet';
        document.head.appendChild(link3);
      } else {
        const link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = 'https://fonts.googleapis.com';
        document.head.appendChild(link);

        const link2 = document.createElement('link');
        link2.rel = 'preconnect';
        link2.href = 'https://fonts.gstatic.com';
        link2.crossOrigin = 'anonymous';
        document.head.appendChild(link2);

        const link3 = document.createElement('link');
        link3.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap';
        link3.rel = 'stylesheet';
        document.head.appendChild(link3);
      }
    }
  }, [locale]);

  return null;
}
