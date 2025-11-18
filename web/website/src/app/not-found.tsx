'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';

export default function NotFound() {
  const t = useTranslations('NotFound');
  const locale = useLocale();

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center max-w-2xl mx-auto px-4">
        <div className="text-8xl font-bold text-primary-soft mb-6 opacity-30">404</div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4">{t('title')}</h1>
        <p className="text-xl text-text-secondary mb-8 leading-relaxed">{t('description')}</p>
        <Link
          href={`/${locale}`}
          className="inline-block bg-accent-base text-white px-8 py-4 rounded-xl hover:bg-accent-bold transition-all duration-300 font-semibold shadow-accent hover:shadow-medium transform hover:scale-105"
        >
          {t('goHome')}
        </Link>
      </div>
    </div>
  );
}
