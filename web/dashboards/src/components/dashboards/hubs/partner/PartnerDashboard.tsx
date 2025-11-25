/**
 * بوابة الشريك - Partner Portal
 * لوحة ويب للشركاء/المتاجر لإدارة المتجر والطلبات
 */

'use client';

import React from 'react';
import { usePartners, useInboundMessages } from '@/hooks/usePartner';

interface PartnerDashboardProps {
  locale: string;
  activeTab: string;
}

export function PartnerDashboard({ locale, activeTab }: PartnerDashboardProps) {
  const isRTL = locale === 'ar';
  const { partners, loading: partnersLoading } = usePartners();

  if (partnersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const partnerStats = [
    { label: isRTL ? 'إجمالي الشركاء' : 'Total Partners', value: partners.length, icon: '📦' },
    { label: isRTL ? 'شركاء نشطون' : 'Active Partners', value: partners.filter(p => p.status === 'active').length, icon: '💰' },
    { label: isRTL ? 'متاجر' : 'Stores', value: partners.reduce((sum, p) => sum + (p.store_count || 0), 0), icon: '⭐' },
    { label: isRTL ? 'طلبات إجمالية' : 'Total Orders', value: partners.reduce((sum, p) => sum + (p.total_orders || 0), 0), icon: '⏳' },
  ];

  return (
    <div className="space-y-6">
      {/* Store Header */}
      <div className="bg-gradient-to-r from-primary to-primary/80 rounded-xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
            <span className="text-3xl">🏪</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{isRTL ? 'متجر النور' : 'Al-Noor Store'}</h2>
            <p className="opacity-90">{isRTL ? 'رام الله - المنارة' : 'Ramallah - Al-Manara'}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {partnerStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-sm text-gray-500">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Active Orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'الطلبات النشطة' : 'Active Orders'}
          </h3>
        </div>
        <div className="divide-y divide-gray-200">
          {orders.map((order) => (
            <div key={order.id} className="p-4 hover:bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm">{order.id}</span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    order.status === 'new' ? 'bg-red-100 text-red-700' :
                    order.status === 'preparing' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {order.status === 'new' ? (isRTL ? 'جديد' : 'New') :
                     order.status === 'preparing' ? (isRTL ? 'قيد التحضير' : 'Preparing') :
                     (isRTL ? 'جاهز' : 'Ready')}
                  </span>
                </div>
                <span className="text-sm text-gray-500">{order.time}</span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{order.customer}</p>
                  <p className="text-sm text-gray-500">{order.items} {isRTL ? 'عناصر' : 'items'}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">{order.total}</p>
                  <button className="text-sm text-primary hover:underline">
                    {isRTL ? 'عرض التفاصيل' : 'View Details'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'إجراءات سريعة' : 'Quick Actions'}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: '📋', label: isRTL ? 'إدارة القائمة' : 'Manage Menu' },
            { icon: '⏰', label: isRTL ? 'ساعات العمل' : 'Working Hours' },
            { icon: '💳', label: isRTL ? 'التسويات' : 'Settlements' },
            { icon: '📊', label: isRTL ? 'التقارير' : 'Reports' },
          ].map((action, index) => (
            <button key={index} className="flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-200 hover:border-primary hover:bg-primary/5 transition-colors">
              <span className="text-2xl">{action.icon}</span>
              <span className="text-sm font-medium text-gray-700">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PartnerDashboard;

