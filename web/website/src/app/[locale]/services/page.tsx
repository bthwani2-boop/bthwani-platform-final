import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { generateMetadata as genMeta } from '../../lib/seo';
import { locales } from '../../i18n/request';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata = genMeta(
  'Services - BThwani Platform',
  'Explore all BThwani platform services',
  'en'
);

export default function ServicesPage() {
  const t = useTranslations('Services');
  const locale = useLocale();

  const services = [
    {
      id: 'dsh',
      name: t('dsh.name'),
      description: t('dsh.description'),
      href: `/${locale}/services/dsh`,
    },
    {
      id: 'knz',
      name: t('knz.name'),
      description: t('knz.description'),
      href: `/${locale}/services/knz`,
    },
    {
      id: 'amn',
      name: t('amn.name'),
      description: t('amn.description'),
      href: `/${locale}/services/amn`,
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">
        {t('title')}
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <Link
            key={service.id}
            href={service.href}
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
          >
            <h2 className="text-2xl font-bold mb-4 text-primary">
              {service.name}
            </h2>
            <p className="text-gray-600">
              {service.description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

