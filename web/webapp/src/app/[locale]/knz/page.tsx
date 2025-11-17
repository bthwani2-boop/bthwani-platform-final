'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useServiceEnabled, useServiceMode } from '../../hooks/useRuntimeVar';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

export default function KNZPage() {
  const t = useTranslations('KNZ');
  const locale = useLocale();
  const isEnabled = useServiceEnabled('KNZ');
  const mode = useServiceMode('KNZ');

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

  const isBrowseOnly = mode === 'browse_only';

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">
        {t('title')}
      </h1>

      {isBrowseOnly && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800">{t('browseOnlyNotice')}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card hover>
          <h3 className="text-xl font-bold mb-2 text-primary">{t('categories.electronics')}</h3>
          <p className="text-gray-600 text-sm">{t('categories.electronicsDesc')}</p>
        </Card>
        
        <Card hover>
          <h3 className="text-xl font-bold mb-2 text-primary">{t('categories.appliances')}</h3>
          <p className="text-gray-600 text-sm">{t('categories.appliancesDesc')}</p>
        </Card>
        
        <Card hover>
          <h3 className="text-xl font-bold mb-2 text-primary">{t('categories.furniture')}</h3>
          <p className="text-gray-600 text-sm">{t('categories.furnitureDesc')}</p>
        </Card>
      </div>

      {!isBrowseOnly && (
        <div className="mt-12 text-center">
          <Button size="lg">
            {t('createListing')}
          </Button>
        </div>
      )}
    </div>
  );
}

