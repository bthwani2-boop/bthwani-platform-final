'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';

export default function ServicesPage() {
  const t = useTranslations('Services');
  const locale = useLocale();

  const services = [
    {
      id: 'dsh',
      name: t('dsh.name'),
      description: t('dsh.description'),
      href: `/${locale}/services/dsh`,
      icon: '🚚',
    },
    {
      id: 'knz',
      name: t('knz.name'),
      description: t('knz.description'),
      href: `/${locale}/services/knz`,
      icon: '🛒',
    },
    {
      id: 'amn',
      name: t('amn.name'),
      description: t('amn.description'),
      href: `/${locale}/services/amn`,
      icon: '🚕',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - خفيف مع حدود */}
      <section className="border-b border-gray-200 py-16 md:py-24 bg-bg-muted">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-text-primary">
            {t('title')}
          </h1>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto">
            {locale === 'ar'
              ? 'اكتشف جميع خدماتنا المبتكرة المصممة لراحتك'
              : 'Discover all our innovative services designed for your convenience'}
          </p>
        </div>
      </section>

      {/* Services Grid - 70-75% أبيض */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <Link
              key={service.id}
              href={service.href}
              className="group bg-white p-8 rounded-2xl shadow-soft hover:shadow-medium transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1 border border-gray-200 hover:border-primary-medium"
            >
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">
                {service.icon}
              </div>
              <h2 className="text-2xl font-bold mb-4 text-text-primary group-hover:text-primary-base transition-colors">
                {service.name}
              </h2>
              <p className="text-text-secondary leading-relaxed mb-6">{service.description}</p>
              <div className="flex items-center font-semibold text-accent-base group-hover:text-accent-bold transition-colors">
                <span>{locale === 'ar' ? 'اعرف المزيد' : 'Learn More'}</span>
                <span className="mr-2 group-hover:translate-x-1 transition-transform inline-block">
                  {locale === 'ar' ? '←' : '→'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
