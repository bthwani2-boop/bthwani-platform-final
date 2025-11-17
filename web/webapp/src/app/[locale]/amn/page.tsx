'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useServiceEnabled, useServiceMode } from '../../hooks/useRuntimeVar';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

export default function AMNPage() {
  const t = useTranslations('AMN');
  const locale = useLocale();
  const isEnabled = useServiceEnabled('AMN');
  const mode = useServiceMode('AMN');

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

  const isInfoOnly = mode === 'info_only';

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">
        {t('title')}
      </h1>

      {isInfoOnly && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-800 mb-4">{t('infoOnlyNotice')}</p>
          <Button variant="primary">
            {t('openInApp')}
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-xl font-bold mb-2 text-primary">{t('features.safe')}</h3>
          <p className="text-gray-600">{t('features.safeDesc')}</p>
        </Card>
        
        <Card>
          <h3 className="text-xl font-bold mb-2 text-primary">{t('features.reliable')}</h3>
          <p className="text-gray-600">{t('features.reliableDesc')}</p>
        </Card>
      </div>

      {!isInfoOnly && (
        <div className="mt-12 text-center">
          <Button size="lg">
            {t('bookRide')}
          </Button>
        </div>
      )}
    </div>
  );
}

