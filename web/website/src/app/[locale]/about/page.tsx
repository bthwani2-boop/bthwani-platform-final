'use client';

import { useTranslations } from 'next-intl';

export default function AboutPage() {
  const t = useTranslations('About');

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - خفيف مع حدود */}
      <section className="border-b border-gray-200 py-16 md:py-24 bg-bg-muted">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-text-primary">
            {t('title')}
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed">
            {t('description')}
          </p>
        </div>
      </section>

      {/* Content Section - 70-75% أبيض */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto">
          {/* Mission Card */}
          <div className="bg-white p-8 md:p-12 rounded-2xl shadow-soft border border-gray-200 mb-8">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-primary-soft rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h2 className="text-3xl font-bold text-text-primary">{t('mission.title')}</h2>
            </div>
            <p className="text-lg text-text-secondary leading-relaxed">
              {t('mission.description')}
            </p>
          </div>

          {/* Vision Card */}
          <div className="bg-white p-8 md:p-12 rounded-2xl shadow-soft border border-gray-200">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-primary-soft rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">👁️</span>
              </div>
              <h2 className="text-3xl font-bold text-text-primary">{t('vision.title')}</h2>
            </div>
            <p className="text-lg text-text-secondary leading-relaxed">{t('vision.description')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
