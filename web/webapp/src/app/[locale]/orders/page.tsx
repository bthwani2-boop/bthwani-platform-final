'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useOrders } from '../../hooks/useOrders';
import Card from '../../components/ui/Card';
import Loading from '../../components/ui/Loading';
import ProtectedRoute from '../../components/ProtectedRoute';
import { formatDate, formatCurrency } from '../../lib/utils';

export default function OrdersPage() {
  const t = useTranslations('Orders');
  const locale = useLocale();
  const router = useRouter();
  
  const { data, isLoading, error } = useOrders();
  const orders = data?.data || [];

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Loading size="lg" className="min-h-[400px]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <div className="text-center py-12">
            <p className="text-red-600 text-lg mb-4">{t('error')}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-primary hover:underline"
            >
              {t('retry')}
            </button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-gray-900">
          {t('title')}
        </h1>

        {orders.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg mb-4">{t('emptyState')}</p>
              <p className="text-gray-500 mb-6">{t('emptyStateDescription')}</p>
              <Link
                href={`/${locale}/dsh`}
                className="inline-block bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-dark transition-colors"
              >
                {t('startShopping')}
              </Link>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order: any) => (
              <Link key={order.id} href={`/${locale}/orders/${order.id}`}>
                <Card hover>
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {t('order')} #{order.id.slice(0, 8)}
                      </h3>
                      <p className="text-gray-600 capitalize">{order.status}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatDate(new Date(order.createdAt), locale)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">
                        {formatCurrency(order.total, locale)}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}

