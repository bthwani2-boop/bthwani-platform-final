import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import { generateMetadata as genMeta } from '../../../lib/seo';
import { locales } from '../../../i18n/request';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata = genMeta(
  'Marketplace - BThwani Platform',
  'An online marketplace for buying and selling products and services',
  'en',
  '/services/knz'
);

export default function KNZServicePage() {
  const t = useTranslations('Services.KNZ');
  const locale = useLocale();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-6 text-gray-900">
          {t('title')}
        </h1>
        
        <p className="text-xl text-gray-600 mb-8">
          {t('description')}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Card>
            <h3 className="text-2xl font-bold mb-4 text-primary">{t('features.categories.title')}</h3>
            <p className="text-gray-600">{t('features.categories.description')}</p>
          </Card>
          
          <Card>
            <h3 className="text-2xl font-bold mb-4 text-primary">{t('features.secure.title')}</h3>
            <p className="text-gray-600">{t('features.secure.description')}</p>
          </Card>
        </div>

        <div className="text-center">
          <Link href="https://app.bthwani.com/knz">
            <Button size="lg">
              {t('cta')}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

