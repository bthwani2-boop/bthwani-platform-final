'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { DollarSign, TrendingUp, Download, Calendar } from 'lucide-react';

export default function FinancePage() {
  const t = useTranslations('Finance');
  const locale = useLocale();

  const summary = [
    {
      key: 'balance',
      label: t('summary.balance'),
      value: '0 YER',
      icon: DollarSign,
      color: 'bg-green-50 text-green-600',
    },
    {
      key: 'pending',
      label: t('summary.pending'),
      value: '0 YER',
      icon: Calendar,
      color: 'bg-yellow-50 text-yellow-600',
    },
    {
      key: 'total',
      label: t('summary.total'),
      value: '0 YER',
      icon: TrendingUp,
      color: 'bg-blue-50 text-blue-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('title')}</h1>
          <p className="text-gray-600">{t('description')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {summary.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.key}
                className="bg-white p-6 rounded-lg shadow-md border border-gray-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${item.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{item.value}</div>
                <div className="text-sm text-gray-600">{item.label}</div>
              </div>
            );
          })}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">{t('transactions.title')}</h2>
            <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-2">
              <Download className="w-5 h-5" />
              {t('transactions.export')}
            </button>
          </div>
          <div className="text-center py-12">
            <p className="text-gray-600">{t('transactions.empty')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

