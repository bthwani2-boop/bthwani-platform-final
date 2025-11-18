'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { generateOrganizationSchema } from '../../lib/seo';

export default function HomePage() {
  const t = useTranslations('HomePage');
  const locale = useLocale();
  const organizationSchema = generateOrganizationSchema(locale);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-12">
          <a href="#main-content" className="skip-link">
            {locale === 'ar' ? 'تخطي إلى المحتوى الرئيسي' : 'Skip to main content'}
          </a>
          <main id="main-content">
            {/* Hero Section - خفيف مع حدود بدلاً من خلفية كاملة */}
            <section
              className="text-center mb-16 pb-16 border-b border-gray-200"
              aria-labelledby="hero-heading"
            >
              <h1
                id="hero-heading"
                className="text-5xl md:text-6xl font-bold mb-6 text-text-primary"
              >
                {t('title')}
              </h1>
              <p className="text-xl text-text-secondary mb-8 max-w-2xl mx-auto">
                {t('description')}
              </p>
              <div className="flex gap-4 justify-center">
                <Link
                  href={`/${locale}/services`}
                  className="bg-primary-base text-white px-8 py-3 rounded-xl hover:bg-primary-bold transition-colors font-semibold shadow-soft"
                >
                  {t('exploreServices')}
                </Link>
                <Link
                  href="https://app.bthwani.com"
                  className="bg-accent-base text-white px-8 py-3 rounded-xl hover:bg-accent-bold transition-all duration-300 font-semibold shadow-accent hover:shadow-medium transform hover:scale-105"
                >
                  {t('getStarted')}
                </Link>
              </div>
            </section>

            {/* Services Section - 70-75% أبيض */}
            <section
              className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16"
              aria-labelledby="services-heading"
            >
              <h2 id="services-heading" className="sr-only">
                {t('exploreServices')}
              </h2>
              <div className="bg-white p-8 rounded-2xl shadow-soft border border-gray-200 hover:shadow-medium transition-all">
                <h3 className="text-2xl font-bold mb-4 text-primary-base">{t('service1.title')}</h3>
                <p className="text-text-secondary mb-4">{t('service1.description')}</p>
                <Link
                  href={`/${locale}/services/dsh`}
                  className="text-primary-medium hover:text-primary-base font-medium transition-colors inline-flex items-center"
                >
                  {t('learnMore')}
                  <span className="mr-2">→</span>
                </Link>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-soft border border-gray-200 hover:shadow-medium transition-all">
                <h3 className="text-2xl font-bold mb-4 text-primary-base">{t('service2.title')}</h3>
                <p className="text-text-secondary mb-4">{t('service2.description')}</p>
                <Link
                  href={`/${locale}/services/knz`}
                  className="text-primary-medium hover:text-primary-base font-medium transition-colors inline-flex items-center"
                >
                  {t('learnMore')}
                  <span className="mr-2">→</span>
                </Link>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-soft border border-gray-200 hover:shadow-medium transition-all">
                <h3 className="text-2xl font-bold mb-4 text-primary-base">{t('service3.title')}</h3>
                <p className="text-text-secondary mb-4">{t('service3.description')}</p>
                <Link
                  href={`/${locale}/services/amn`}
                  className="text-primary-medium hover:text-primary-base font-medium transition-colors inline-flex items-center"
                >
                  {t('learnMore')}
                  <span className="mr-2">→</span>
                </Link>
              </div>
            </section>
          </main>
        </div>
      </div>
    </>
  );
}
