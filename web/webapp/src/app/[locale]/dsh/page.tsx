'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import Link from 'next/link';
import { useServiceEnabled } from '../../../hooks/useRuntimeVar';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';

export default function DSHPage() {
  const t = useTranslations('DSH');
  const locale = useLocale();
  const isEnabled = useServiceEnabled('DSH');

  if (!isEnabled) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">{t('notAvailable')}</h1>
          <p className="text-gray-600">{t('notAvailableDescription')}</p>
        </div>
      </div>
    );
  }

  const categories = [
    {
      id: 'restaurants',
      name: t('categories.restaurants'),
      description: t('categories.restaurantsDesc'),
      icon: '🍽️',
    },
    {
      id: 'supermarkets',
      name: t('categories.supermarkets'),
      description: t('categories.supermarketsDesc'),
      icon: '🛒',
    },
    {
      id: 'pharmacies',
      name: t('categories.pharmacies'),
      description: t('categories.pharmaciesDesc'),
      icon: '💊',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">
        {t('title')}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {categories.map((category) => (
          <Link key={category.id} href={`/${locale}/dsh/${category.id}`}>
            <Card hover>
              <div className="text-4xl mb-4">{category.icon}</div>
              <h3 className="text-xl font-bold mb-2 text-primary">{category.name}</h3>
              <p className="text-gray-600 text-sm">{category.description}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="text-center">
        <Button size="lg">
          {t('startOrder')}
        </Button>
      </div>
    </div>
  );
}

