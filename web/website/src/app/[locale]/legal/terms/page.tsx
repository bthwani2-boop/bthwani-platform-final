import { getTranslations } from 'next-intl/server';
import { generateMetadata as genMeta } from '../../../lib/seo';
import Card from '../../../components/ui/Card';
import { locales } from '../../../i18n/request';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata = genMeta(
  'Terms & Conditions - BThwani Platform',
  'Terms and conditions for using BThwani platform services',
  'en',
  '/legal/terms'
);

export default async function TermsPage() {
  const t = await getTranslations('Legal.Terms');

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-900">
          {t('title')}
        </h1>

        <Card>
          <div className="prose max-w-none space-y-6">
            <section>
              <h2 className="text-2xl font-bold mb-4">{t('section1.title')}</h2>
              <p className="text-gray-600">{t('section1.content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">{t('section2.title')}</h2>
              <p className="text-gray-600">{t('section2.content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">{t('section3.title')}</h2>
              <p className="text-gray-600">{t('section3.content')}</p>
            </section>
          </div>
        </Card>
      </div>
    </div>
  );
}

