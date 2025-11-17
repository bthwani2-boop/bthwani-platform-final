import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { locales } from '../../i18n/request';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default function HomePage() {
  const t = useTranslations('HomePage');
  const locale = useLocale();

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="text-center mb-16">
        <h1 className="text-5xl font-bold mb-6 text-gray-900">
          {t('title')}
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          {t('description')}
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href={`/${locale}/services`}
            className="bg-primary text-white px-8 py-3 rounded-lg hover:bg-primary-dark transition-colors font-semibold"
          >
            {t('exploreServices')}
          </Link>
          <Link
            href="https://app.bthwani.com"
            className="bg-secondary text-white px-8 py-3 rounded-lg hover:bg-secondary-dark transition-colors font-semibold"
          >
            {t('getStarted')}
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-2xl font-bold mb-4 text-primary">{t('service1.title')}</h3>
          <p className="text-gray-600 mb-4">{t('service1.description')}</p>
          <Link href={`/${locale}/services/dsh`} className="text-primary hover:underline">
            {t('learnMore')} →
          </Link>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-2xl font-bold mb-4 text-primary">{t('service2.title')}</h3>
          <p className="text-gray-600 mb-4">{t('service2.description')}</p>
          <Link href={`/${locale}/services/knz`} className="text-primary hover:underline">
            {t('learnMore')} →
          </Link>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-2xl font-bold mb-4 text-primary">{t('service3.title')}</h3>
          <p className="text-gray-600 mb-4">{t('service3.description')}</p>
          <Link href={`/${locale}/services/amn`} className="text-primary hover:underline">
            {t('learnMore')} →
          </Link>
        </div>
      </section>
    </div>
  );
}
