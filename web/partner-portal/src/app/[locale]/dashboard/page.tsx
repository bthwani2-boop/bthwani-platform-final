'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import Link from 'next/link';
import { Package, Calendar, DollarSign, TrendingUp, Users, Clock } from 'lucide-react';

export default function DashboardPage() {
  const t = useTranslations('Dashboard');
  const locale = useLocale();

  const stats = [
    {
      key: 'orders',
      icon: Package,
      value: '0',
      label: t('stats.orders'),
      color: 'bg-blue-50 text-blue-600',
    },
    {
      key: 'bookings',
      icon: Calendar,
      value: '0',
      label: t('stats.bookings'),
      color: 'bg-green-50 text-green-600',
    },
    {
      key: 'revenue',
      icon: DollarSign,
      value: '0 YER',
      label: t('stats.revenue'),
      color: 'bg-purple-50 text-purple-600',
    },
    {
      key: 'growth',
      icon: TrendingUp,
      value: '0%',
      label: t('stats.growth'),
      color: 'bg-orange-50 text-orange-600',
    },
  ];

  const quickActions = [
    {
      key: 'orders',
      href: `/${locale}/orders`,
      icon: Package,
      title: t('quickActions.orders'),
      description: t('quickActions.ordersDescription'),
    },
    {
      key: 'bookings',
      href: `/${locale}/bookings`,
      icon: Calendar,
      title: t('quickActions.bookings'),
      description: t('quickActions.bookingsDescription'),
    },
    {
      key: 'finance',
      href: `/${locale}/finance`,
      icon: DollarSign,
      title: t('quickActions.finance'),
      description: t('quickActions.financeDescription'),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('title')}</h1>
          <p className="text-gray-600">{t('description')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.key}
                className="bg-white p-6 rounded-lg shadow-md border border-gray-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            );
          })}
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('quickActions.title')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.key}
                  href={action.href}
                  className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
                >
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-primary/10 rounded-lg mr-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{action.title}</h3>
                  </div>
                  <p className="text-gray-600 text-sm">{action.description}</p>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('recentActivity.title')}</h2>
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">{t('recentActivity.empty')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

