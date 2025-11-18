'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';

export default function JoinPage() {
  const t = useTranslations('Join');
  const locale = useLocale();

  const joinOptions = [
    {
      id: 'captain',
      href: `/${locale}/join/captain`,
      title: t('captain.title'),
      subtitle: t('captain.subtitle'),
      description: t('captain.description'),
      icon: '🚗',
    },
    {
      id: 'partner',
      href: `/${locale}/join/partner`,
      title: t('partner.title'),
      subtitle: t('partner.subtitle'),
      description: t('partner.description'),
      icon: '🤝',
    },
    {
      id: 'employee',
      href: `/${locale}/join/employee`,
      title: t('employee.title'),
      subtitle: t('employee.subtitle'),
      description: t('employee.description'),
      icon: '👔',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - خفيف مع حدود بدلاً من خلفية كاملة */}
      <section className="border-b border-gray-200 py-20 md:py-28 bg-bg-muted">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-text-primary">
            {t('title')}
          </h1>
          <p className="text-xl md:text-2xl text-text-secondary max-w-3xl mx-auto leading-relaxed">
            {t('subtitle')}
          </p>
        </div>
      </section>

      {/* Main Content - 70-75% أبيض */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {joinOptions.map((option) => (
            <Link
              key={option.id}
              href={option.href}
              className="group bg-white rounded-2xl p-8 transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1 shadow-soft hover:shadow-medium border border-gray-200 hover:border-primary-medium"
            >
              {/* Icon */}
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-6 bg-primary-soft transition-transform group-hover:scale-110">
                {option.icon}
              </div>

              {/* Content */}
              <h2 className="text-2xl md:text-3xl font-bold mb-3 text-text-primary group-hover:text-primary-base transition-colors">
                {option.title}
              </h2>
              <p className="text-sm font-semibold mb-4 text-text-muted uppercase tracking-wide">
                {option.subtitle}
              </p>
              <p className="text-text-secondary mb-6 leading-relaxed">{option.description}</p>

              {/* CTA - 10% Accent Orange */}
              <div className="flex items-center font-semibold text-accent-base group-hover:text-accent-bold transition-colors">
                <span>{locale === 'ar' ? 'اعرف المزيد' : 'Learn More'}</span>
                <span className="mr-2 group-hover:translate-x-1 transition-transform inline-block">
                  {locale === 'ar' ? '←' : '→'}
                </span>
              </div>
            </Link>
          ))}
        </section>

        {/* Additional Info Section */}
        <section className="mt-24 max-w-4xl mx-auto text-center">
          <div className="bg-white rounded-2xl p-8 md:p-12 shadow-soft border border-gray-200">
            <h3 className="text-2xl md:text-3xl font-bold mb-4 text-text-primary">
              {locale === 'ar' ? 'لماذا بثواني؟' : 'Why BThwani?'}
            </h3>
            <p className="text-lg text-text-secondary leading-relaxed">
              {locale === 'ar'
                ? 'نوفر لك منصة موثوقة وآمنة لتحقيق أهدافك المهنية. انضم إلى مجتمعنا المتنامي وكن جزءاً من مستقبل الخدمات الرقمية في اليمن.'
                : 'We provide you with a reliable and secure platform to achieve your professional goals. Join our growing community and be part of the future of digital services in Yemen.'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
