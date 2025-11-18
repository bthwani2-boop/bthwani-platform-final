import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generateMetadata as genMeta } from '../../../../lib/seo';
import Card from '../../../../components/ui/Card';
import { locales } from '../../../../i18n/request';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata = genMeta(
  'Terms & Conditions - BThwani Platform',
  'Terms and conditions for using BThwani platform services',
  'en',
  '/legal/terms',
);

export default async function TermsPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations('Legal.Terms');

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - خفيف مع حدود */}
      <section className="border-b border-gray-200 py-16 md:py-24 bg-bg-muted">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-text-primary">
            {t('title')}
          </h1>
          <p className="text-xl text-text-muted max-w-2xl mx-auto">
            {locale === 'ar'
              ? 'الشروط والأحكام لاستخدام منصة بثواني'
              : 'Terms and conditions for using BThwani platform'}
          </p>
        </div>
      </section>

      {/* Content Section - 70-75% أبيض */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto">
          <Card className="p-8 md:p-12">
            <div className="prose max-w-none space-y-8">
              <section>
                <h2 className="text-2xl font-bold mb-4 text-text-primary">{t('section1.title')}</h2>
                <p className="text-text-secondary leading-relaxed">{t('section1.content')}</p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4 text-text-primary">{t('section2.title')}</h2>
                <p className="text-text-secondary leading-relaxed">{t('section2.content')}</p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4 text-text-primary">{t('section3.title')}</h2>
                <p className="text-text-secondary leading-relaxed">{t('section3.content')}</p>
              </section>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
