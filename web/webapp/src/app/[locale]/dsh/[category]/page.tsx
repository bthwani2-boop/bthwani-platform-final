'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useParams } from 'next/navigation';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Loading from '../../../components/ui/Loading';

export default function DSHCategoryPage() {
  const t = useTranslations('DSH.Category');
  const locale = useLocale();
  const params = useParams();
  const category = params.category as string;

  // TODO: Fetch products/partners for this category
  const isLoading = false;
  const items: any[] = [];

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Loading size="lg" className="min-h-[400px]" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 text-gray-900 capitalize">
        {category}
      </h1>

      {items.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg mb-4">{t('emptyState')}</p>
            <p className="text-gray-500">{t('emptyStateDescription')}</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <Card key={item.id} hover>
              <h3 className="text-lg font-semibold mb-2">{item.name}</h3>
              <p className="text-gray-600 text-sm mb-4">{item.description}</p>
              <Button size="sm" className="w-full">
                {t('view')}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

