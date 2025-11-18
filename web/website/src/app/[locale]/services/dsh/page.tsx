'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import Button from '../../../../components/ui/Button';
import Card from '../../../../components/ui/Card';

export default function DSHServicePage() {
  const t = useTranslations('Services.dsh');

  const features = [
    {
      key: 'fast',
      icon: '⚡',
    },
    {
      key: 'secure',
      icon: '🔒',
    },
    {
      key: 'wide',
      icon: '🌐',
    },
    {
      key: 'tracking',
      icon: '📍',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - خفيف مع حدود */}
      <section className="border-b border-primary-medium py-16 md:py-24 bg-primary-soft">
        <div className="container mx-auto px-4 text-center">
          <div className="text-6xl mb-6">🚚</div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-primary-bold">
            {t('title')}
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed">
            {t('description')}
          </p>
        </div>
      </section>

      {/* Features Section - 70-75% أبيض */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {features.map((feature) => (
              <Card key={feature.key} hover className="p-8">
                <div className="text-5xl mb-6">{feature.icon}</div>
                <h3 className="text-2xl font-bold mb-4 text-text-primary">
                  {t(`features.${feature.key}.title`)}
                </h3>
                <p className="text-text-secondary leading-relaxed">
                  {t(`features.${feature.key}.description`)}
                </p>
              </Card>
            ))}
          </div>

          {/* CTA Section - 10% Accent */}
          <div className="text-center">
            <Link
              href="https://app.bthwani.com/dsh"
              onClick={() => {
                if (typeof window !== 'undefined' && 'plausible' in window) {
                  (
                    window as {
                      plausible: (
                        event: string,
                        options?: { props?: Record<string, string> },
                      ) => void;
                    }
                  ).plausible('site.service_click', {
                    props: { service: 'dsh', source: 'website' },
                  });
                }
              }}
            >
              <Button variant="secondary" size="lg">
                {t('cta')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
