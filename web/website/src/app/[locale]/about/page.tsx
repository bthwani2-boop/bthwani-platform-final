import { useTranslations } from 'next-intl';
import { generateMetadata as genMeta } from '../../lib/seo';
import { locales } from '../../i18n/request';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata = genMeta(
  'About Us - BThwani Platform',
  'Learn more about BThwani platform',
  'en'
);

export default function AboutPage() {
  const t = useTranslations('About');

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">
        {t('title')}
      </h1>
      
      <div className="prose max-w-none">
        <p className="text-lg text-gray-600 mb-6">
          {t('description')}
        </p>
        
        <h2 className="text-2xl font-bold mt-8 mb-4">
          {t('mission.title')}
        </h2>
        <p className="text-gray-600 mb-6">
          {t('mission.description')}
        </p>
        
        <h2 className="text-2xl font-bold mt-8 mb-4">
          {t('vision.title')}
        </h2>
        <p className="text-gray-600">
          {t('vision.description')}
        </p>
      </div>
    </div>
  );
}

