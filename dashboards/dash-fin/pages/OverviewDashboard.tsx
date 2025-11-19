'use client';

import React, { useState, useEffect } from 'react';
import { DashboardShell } from '../../_shared/components/DashboardShell';
import { useTranslation } from 'react-i18next';

interface FinancialOverview {
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  totalRevenue: number;
  totalExpenses: number;
  cashBalance: number;
  walletBalance: number;
}

export default function FinOverviewDashboard() {
  const { t, i18n } = useTranslation();
  const [overview, setOverview] = useState<FinancialOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Fetch from /api/fin/overview
    // For now, using mock data
    setOverview({
      totalAssets: 0,
      totalLiabilities: 0,
      totalEquity: 0,
      totalRevenue: 0,
      totalExpenses: 0,
      cashBalance: 0,
      walletBalance: 0,
    });
    setLoading(false);
  }, []);

  return (
    <DashboardShell surface="finance" role="finance" screenId="fin.overview.dashboard">
      <div className="p-6" dir={i18n.dir()}>
        <h1 className="text-2xl font-bold mb-6">
          {t('fin.overview.title', 'لوحة التحكم المالية')}
        </h1>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Assets Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('fin.overview.assets', 'الأصول')}
              </h3>
              <p className="text-2xl font-bold text-green-600">
                {overview?.totalAssets.toLocaleString()} YER
              </p>
            </div>

            {/* Liabilities Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('fin.overview.liabilities', 'الالتزامات')}
              </h3>
              <p className="text-2xl font-bold text-red-600">
                {overview?.totalLiabilities.toLocaleString()} YER
              </p>
            </div>

            {/* Revenue Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('fin.overview.revenue', 'الإيرادات')}
              </h3>
              <p className="text-2xl font-bold text-blue-600">
                {overview?.totalRevenue.toLocaleString()} YER
              </p>
            </div>

            {/* Expenses Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('fin.overview.expenses', 'المصروفات')}
              </h3>
              <p className="text-2xl font-bold text-orange-600">
                {overview?.totalExpenses.toLocaleString()} YER
              </p>
            </div>

            {/* Cash Balance Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('fin.overview.cash', 'النقد')}
              </h3>
              <p className="text-2xl font-bold text-purple-600">
                {overview?.cashBalance.toLocaleString()} YER
              </p>
            </div>

            {/* Wallet Balance Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('fin.overview.wallet', 'Wallet')}
              </h3>
              <p className="text-2xl font-bold text-indigo-600">
                {overview?.walletBalance.toLocaleString()} YER
              </p>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">
            {t('fin.overview.quickActions', 'إجراءات سريعة')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/dash-fin/ledger/chart-of-accounts"
              className="bg-white rounded-lg shadow p-4 hover:shadow-md transition"
            >
              <h3 className="font-medium">{t('fin.overview.viewCoa', 'شجرة الحسابات')}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {t('fin.overview.viewCoaDesc', 'عرض شجرة الحسابات الكاملة')}
              </p>
            </a>
            <a
              href="/dash-fin/journal/list"
              className="bg-white rounded-lg shadow p-4 hover:shadow-md transition"
            >
              <h3 className="font-medium">{t('fin.overview.viewJournals', 'القيود')}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {t('fin.overview.viewJournalsDesc', 'عرض جميع القيود')}
              </p>
            </a>
            <a
              href="/dash-fin/settlements/list"
              className="bg-white rounded-lg shadow p-4 hover:shadow-md transition"
            >
              <h3 className="font-medium">{t('fin.overview.viewSettlements', 'التسويات')}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {t('fin.overview.viewSettlementsDesc', 'عرض دفعات التسوية')}
              </p>
            </a>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
