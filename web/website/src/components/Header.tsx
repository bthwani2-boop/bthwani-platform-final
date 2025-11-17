'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';

export default function Header() {
  const t = useTranslations('Header');
  const locale = useLocale();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link href={`/${locale}`} className="text-2xl font-bold text-primary">
            BThwani
          </Link>
          
          <div className="flex items-center gap-6">
            <Link 
              href={`/${locale}/services`}
              className="text-gray-700 hover:text-primary transition-colors"
            >
              {t('services')}
            </Link>
            <Link 
              href={`/${locale}/about`}
              className="text-gray-700 hover:text-primary transition-colors"
            >
              {t('about')}
            </Link>
            <Link 
              href={`/${locale === 'ar' ? 'en' : 'ar'}`}
              className="text-gray-700 hover:text-primary transition-colors"
            >
              {locale === 'ar' ? 'English' : 'العربية'}
            </Link>
            <Link
              href="https://app.bthwani.com"
              className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors"
              onClick={() => {
                if (typeof window !== 'undefined' && (window as any).plausible) {
                  (window as any).plausible('cta_click', { props: { cta: 'get_started', location: 'header' } });
                }
              }}
            >
              {t('getStarted')}
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}

