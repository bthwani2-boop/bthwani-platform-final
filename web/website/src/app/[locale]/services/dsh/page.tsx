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
  'Delivery & Shopping - BThwani Platform',
  'Order from restaurants and stores and get fast, secure delivery',
  'en',
  '/services/dsh'
);

export default function DSHServicePage() {
  const t = useTranslations('Services.DSH');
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
            <h3 className="text-2xl font-bold mb-4 text-primary">{t('features.fast.title')}</h3>
            <p className="text-gray-600">{t('features.fast.description')}</p>
          </Card>
          
          <Card>
            <h3 className="text-2xl font-bold mb-4 text-primary">{t('features.secure.title')}</h3>
            <p className="text-gray-600">{t('features.secure.description')}</p>
          </Card>
          
          <Card>
            <h3 className="text-2xl font-bold mb-4 text-primary">{t('features.wide.title')}</h3>
            <p className="text-gray-600">{t('features.wide.description')}</p>
          </Card>
          
          <Card>
            <h3 className="text-2xl font-bold mb-4 text-primary">{t('features.tracking.title')}</h3>
            <p className="text-gray-600">{t('features.tracking.description')}</p>
          </Card>
        </div>

        <div className="text-center">
          <Link 
            href="https://app.bthwani.com/dsh"
            onClick={() => {
              if (typeof window !== 'undefined' && (window as any).plausible) {
                (window as any).plausible('site.service_click', { props: { service: 'dsh', source: 'website' } });
              }
            }}
          >
            <Button size="lg">
              {t('cta')}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

