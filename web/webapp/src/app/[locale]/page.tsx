'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';

export default function HomePage() {
  const t = useTranslations('HomePage');
  const locale = useLocale();

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="mb-12">
        <h1 className="text-4xl font-bold mb-4 text-gray-900">
          {t('welcome')}
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          {t('description')}
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link
          href={`/${locale}/dsh`}
          className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
        >
          <h3 className="text-xl font-bold mb-2 text-primary">{t('dsh')}</h3>
          <p className="text-gray-600 text-sm">{t('dshDescription')}</p>
        </Link>
        
        <Link
          href={`/${locale}/orders`}
          className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
        >
          <h3 className="text-xl font-bold mb-2 text-primary">{t('orders')}</h3>
          <p className="text-gray-600 text-sm">{t('ordersDescription')}</p>
        </Link>
        
        <Link
          href={`/${locale}/profile`}
          className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
        >
          <h3 className="text-xl font-bold mb-2 text-primary">{t('profile')}</h3>
          <p className="text-gray-600 text-sm">{t('profileDescription')}</p>
        </Link>
      </section>
    </div>
  );
}

