'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useParams } from 'next/navigation';
import { useOrder } from '../../../hooks/useOrders';
import Card from '../../../components/ui/Card';
import Loading from '../../../components/ui/Loading';
import Button from '../../../components/ui/Button';
import ProtectedRoute from '../../../components/ProtectedRoute';
import { formatDate, formatCurrency } from '../../../lib/utils';

export default function OrderDetailsPage() {
  const t = useTranslations('OrderDetails');
  const locale = useLocale();
  const params = useParams();
  const orderId = params.orderId as string;
  
  const { data: order, isLoading, error } = useOrder(orderId);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Loading size="lg" className="min-h-[400px]" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <div className="text-center py-12">
            <p className="text-red-600 text-lg mb-4">{t('notFound')}</p>
            <Button variant="outline" onClick={() => window.history.back()}>
              {t('goBack')}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => window.history.back()}>
            ← {t('back')}
          </Button>
        </div>

        <Card>
          <div className="space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {t('title')} #{order.id}
              </h1>
              <p className="text-gray-600">
                {t('createdAt')}: {formatDate(new Date(order.createdAt), locale)}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">{t('status')}</h3>
                <p className="text-gray-700">{order.status}</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">{t('total')}</h3>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(order.total, locale)}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold mb-4">{t('actions')}</h3>
              <div className="flex gap-4">
                <Button variant="outline">
                  {t('track')}
                </Button>
                <Button variant="outline">
                  {t('chat')}
                </Button>
                <Button variant="outline">
                  {t('receipt')}
                </Button>
              </div>
            </div>
          </div>
        </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}

