'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import Link from 'next/link';

export default function PartnerPortalHomePage() {
  const t = useTranslations('HomePage');
  const locale = useLocale();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <section className="mb-12 text-center">
          <h1 className="text-4xl font-bold mb-4 text-gray-900">
            {t('welcome')}
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            {t('description')}
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            href={`/${locale}/dashboard`}
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
          >
            <h3 className="text-xl font-bold mb-2 text-primary">{t('dashboard')}</h3>
            <p className="text-gray-600 text-sm">{t('dashboardDescription')}</p>
          </Link>
          
          <Link
            href={`/${locale}/orders`}
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
          >
            <h3 className="text-xl font-bold mb-2 text-primary">{t('orders')}</h3>
            <p className="text-gray-600 text-sm">{t('ordersDescription')}</p>
          </Link>
          
          <Link
            href={`/${locale}/bookings`}
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
          >
            <h3 className="text-xl font-bold mb-2 text-primary">{t('bookings')}</h3>
            <p className="text-gray-600 text-sm">{t('bookingsDescription')}</p>
          </Link>

          <Link
            href={`/${locale}/finance`}
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
          >
            <h3 className="text-xl font-bold mb-2 text-primary">{t('finance')}</h3>
            <p className="text-gray-600 text-sm">{t('financeDescription')}</p>
          </Link>

          <Link
            href={`/${locale}/store`}
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
          >
            <h3 className="text-xl font-bold mb-2 text-primary">{t('store')}</h3>
            <p className="text-gray-600 text-sm">{t('storeDescription')}</p>
          </Link>

          <Link
            href={`/${locale}/subscriptions`}
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
          >
            <h3 className="text-xl font-bold mb-2 text-primary">{t('subscriptions')}</h3>
            <p className="text-gray-600 text-sm">{t('subscriptionsDescription')}</p>
          </Link>
        </section>
      </div>
    </div>
  );
}



