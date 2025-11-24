'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Star,
  Calendar,
  Download
} from 'lucide-react';

interface AnalyticsData {
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    lastMonth: number;
    growth: number;
  };
  orders: {
    total: number;
    completed: number;
    pending: number;
    cancelled: number;
    averageOrderValue: number;
    growth: number;
  };
  customers: {
    total: number;
    new: number;
    returning: number;
    averageRating: number;
    topCustomers: Array<{
      id: string;
      name: string;
      totalOrders: number;
      totalSpent: number;
    }>;
  };
  products: {
    total: number;
    topSelling: Array<{
      id: string;
      name: string;
      sold: number;
      revenue: number;
    }>;
  };
  chartData: {
    revenue: Array<{ date: string; amount: number }>;
    orders: Array<{ date: string; count: number }>;
  };
}

export default function AnalyticsDashboard() {
  const t = useTranslations('analytics');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  // Mock data - in production, this would come from API
  const mockData: AnalyticsData = {
    revenue: {
      today: 125000,
      yesterday: 98000,
      thisWeek: 750000,
      lastWeek: 680000,
      thisMonth: 2850000,
      lastMonth: 2600000,
      growth: 9.6
    },
    orders: {
      total: 1250,
      completed: 1180,
      pending: 45,
      cancelled: 25,
      averageOrderValue: 22800,
      growth: 12.5
    },
    customers: {
      total: 890,
      new: 45,
      returning: 845,
      averageRating: 4.6,
      topCustomers: [
        { id: '1', name: 'أحمد محمد', totalOrders: 25, totalSpent: 425000 },
        { id: '2', name: 'فاطمة علي', totalOrders: 18, totalSpent: 312000 },
        { id: '3', name: 'محمد أحمد', totalOrders: 15, totalSpent: 278000 }
      ]
    },
    products: {
      total: 45,
      topSelling: [
        { id: '1', name: 'طبق المندي', sold: 145, revenue: 580000 },
        { id: '2', name: 'سلطة طازجة', sold: 98, revenue: 294000 },
        { id: '3', name: 'عصير برتقال', sold: 76, revenue: 152000 }
      ]
    },
    chartData: {
      revenue: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        amount: Math.floor(Math.random() * 100000) + 50000
      })),
      orders: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        count: Math.floor(Math.random() * 50) + 10
      }))
    }
  };

  useEffect(() => {
    // Simulate API call
    const loadData = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1500));
      setData(mockData);
      setLoading(false);
    };

    loadData();
  }, [timeRange]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">{t('loading')}</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">{t('error')}</p>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-YE', {
      style: 'currency',
      currency: 'YER',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const GrowthIndicator = ({ value }: { value: number }) => (
    <div className={`flex items-center gap-1 text-sm ${
      value >= 0 ? 'text-green-600' : 'text-red-600'
    }`}>
      {value >= 0 ? (
        <TrendingUp className="w-4 h-4" />
      ) : (
        <TrendingDown className="w-4 h-4" />
      )}
      <span>{Math.abs(value)}%</span>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-600 mt-1">{t('subtitle')}</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as typeof timeRange)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7d">{t('last7Days')}</option>
            <option value="30d">{t('last30Days')}</option>
            <option value="90d">{t('last90Days')}</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            {t('export')}
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Revenue */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('revenue')}</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(data.revenue.thisMonth)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <GrowthIndicator value={data.revenue.growth} />
          </div>
        </div>

        {/* Orders */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('orders')}</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.orders.total}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <GrowthIndicator value={data.orders.growth} />
          </div>
        </div>

        {/* Customers */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('customers')}</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.customers.total}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-gray-600">
              {data.customers.new} {t('newThisMonth')}
            </span>
          </div>
        </div>

        {/* Rating */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('rating')}</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.customers.averageRating}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <Star className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm text-gray-600">
              {t('outOf5Stars')}
            </span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {t('revenueChart')}
          </h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            {/* Placeholder for chart - in production use recharts or similar */}
            <div className="text-center">
              <Calendar className="w-12 h-12 mx-auto mb-2" />
              <p>{t('chartPlaceholder')}</p>
            </div>
          </div>
        </div>

        {/* Orders Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {t('ordersChart')}
          </h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <Calendar className="w-12 h-12 mx-auto mb-2" />
              <p>{t('chartPlaceholder')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Customers */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {t('topCustomers')}
          </h3>
          <div className="space-y-4">
            {data.customers.topCustomers.map((customer, index) => (
              <div key={customer.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{customer.name}</p>
                    <p className="text-sm text-gray-600">
                      {customer.totalOrders} {t('orders')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    {formatCurrency(customer.totalSpent)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {t('topProducts')}
          </h3>
          <div className="space-y-4">
            {data.products.topSelling.map((product, index) => (
              <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">
                      {product.sold} {t('sold')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    {formatCurrency(product.revenue)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Order Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {t('orderStatus')}
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">{t('completed')}</span>
              <span className="font-medium text-green-600">{data.orders.completed}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t('pending')}</span>
              <span className="font-medium text-yellow-600">{data.orders.pending}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t('cancelled')}</span>
              <span className="font-medium text-red-600">{data.orders.cancelled}</span>
            </div>
          </div>
        </div>

        {/* Customer Insights */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {t('customerInsights')}
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">{t('totalCustomers')}</span>
              <span className="font-medium">{data.customers.total}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t('newCustomers')}</span>
              <span className="font-medium text-green-600">+{data.customers.new}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t('returningCustomers')}</span>
              <span className="font-medium">{data.customers.returning}</span>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {t('performance')}
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">{t('avgOrderValue')}</span>
              <span className="font-medium">{formatCurrency(data.orders.averageOrderValue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t('totalProducts')}</span>
              <span className="font-medium">{data.products.total}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t('completionRate')}</span>
              <span className="font-medium text-green-600">
                {Math.round((data.orders.completed / data.orders.total) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
