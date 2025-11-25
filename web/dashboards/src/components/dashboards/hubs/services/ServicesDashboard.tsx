/**
 * لوحات الخدمات - Services Dashboard
 * لوحات تحكم موحّدة لجميع الخدمات (DSH, KNZ, AMN, KWD, SND, MRF, ESF, ARB, WLT)
 */

'use client';

import React from 'react';
import { useServices } from '@/hooks/useAdmin';

interface ServicesDashboardProps {
  locale: string;
  activeTab: string;
}

export function ServicesDashboard({ locale, activeTab }: ServicesDashboardProps) {
  const isRTL = locale === 'ar';
  const { services, loading } = useServices();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const getServiceIcon = (id: string) => {
    const icons: Record<string, string> = {
      DSH: '🛒', KNZ: '🏪', AMN: '🚗', KWD: '💼', SND: '⚡',
      MRF: '🔍', ESF: '🩸', ARB: '🤝', WLT: '💳'
    };
    return icons[id] || '📦';
  };

  return (
    <div className="space-y-6">
      {/* Services Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm text-gray-500 mb-2">{isRTL ? 'خدمات نشطة' : 'Active Services'}</h3>
          <p className="text-3xl font-bold text-green-600">9/9</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm text-gray-500 mb-2">{isRTL ? 'إجمالي الطلبات اليوم' : 'Total Orders Today'}</h3>
          <p className="text-3xl font-bold text-primary">5,972</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm text-gray-500 mb-2">{isRTL ? 'إجمالي الإيرادات' : 'Total Revenue'}</h3>
          <p className="text-3xl font-bold text-gray-900">₪763,081</p>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.length === 0 ? (
          <div className="col-span-full text-center text-gray-500 py-8">
            {isRTL ? 'لا توجد خدمات' : 'No services'}
          </div>
        ) : (
          services.map((service) => (
            <div key={service.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">{getServiceIcon(service.code)}</span>
                  </div>
                  <div>
                    <h3 className="font-bold">{service.code}</h3>
                    <p className="text-sm text-gray-500">{service.name}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  service.status === 'active' ? 'bg-green-100 text-green-700' :
                  service.status === 'maintenance' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {service.status === 'active' ? (isRTL ? 'نشط' : 'Active') :
                   service.status === 'maintenance' ? (isRTL ? 'صيانة' : 'Maintenance') :
                   (isRTL ? 'غير نشط' : 'Inactive')}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">{isRTL ? 'الحالة' : 'Health'}</p>
                  <p className="text-xl font-bold">
                    {service.health === 'healthy' ? '✅' : service.health === 'degraded' ? '⚠️' : '❌'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">{isRTL ? 'الإصدار' : 'Version'}</p>
                  <p className="text-xl font-bold text-gray-600">{service.version || '—'}</p>
                </div>
              </div>
              <button className="w-full mt-4 py-2 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-primary/5 transition-colors">
                {isRTL ? 'عرض التفاصيل' : 'View Details'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ServicesDashboard;

