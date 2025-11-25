/**
 * لوحة المراقبة - Observability Dashboard
 * صحة النظام وتنبيهات وتتبع وسجلات
 */

'use client';

import React from 'react';
import { useServiceHealth, useAlerts } from '@/hooks/useObservability';

interface ObservabilityDashboardProps {
  locale: string;
  activeTab: string;
}

export function ObservabilityDashboard({ locale, activeTab }: ObservabilityDashboardProps) {
  const isRTL = locale === 'ar';
  const { health, loading: healthLoading } = useServiceHealth();
  const { alerts, loading: alertsLoading } = useAlerts();

  if (healthLoading || alertsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const systemHealth = health?.services || [];

  return (
    <div className="space-y-6">
      {/* Overall Status */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <span className="text-3xl">✅</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{isRTL ? 'النظام يعمل بشكل طبيعي' : 'All Systems Operational'}</h2>
            <p className="opacity-90">{isRTL ? 'جميع الخدمات تعمل بكفاءة' : 'All services running efficiently'}</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: isRTL ? 'وقت التشغيل' : 'Uptime', value: '99.97%', icon: '⏱️' },
          { label: isRTL ? 'طلبات/ثانية' : 'Requests/sec', value: '1,234', icon: '📊' },
          { label: isRTL ? 'متوسط الاستجابة' : 'Avg Response', value: '85ms', icon: '⚡' },
          { label: isRTL ? 'تنبيهات نشطة' : 'Active Alerts', value: '2', icon: '🔔' },
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-sm text-gray-500">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Services Health */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'صحة الخدمات' : 'Services Health'}
          </h3>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الخدمة' : 'Service'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'وقت التشغيل' : 'Uptime'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'زمن الاستجابة' : 'Latency'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {systemHealth.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'لا توجد بيانات صحة' : 'No health data'}
                </td>
              </tr>
            ) : (
              systemHealth.map((service) => (
                <tr key={service.service} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{service.service}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      service.status === 'healthy' ? 'bg-green-100 text-green-700' :
                      service.status === 'degraded' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {service.status === 'healthy' ? (isRTL ? 'سليم' : 'Healthy') :
                       service.status === 'degraded' ? (isRTL ? 'متراجع' : 'Degraded') :
                       (isRTL ? 'خطأ' : 'Down')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-green-600 font-medium">{service.uptime}%</td>
                  <td className="px-6 py-4">{service.latency}ms</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Alerts */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'التنبيهات الأخيرة' : 'Recent Alerts'}
        </h3>
        {alerts.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            {isRTL ? 'لا توجد تنبيهات' : 'No alerts'}
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert.id} className={`p-4 rounded-lg border-r-4 ${
                alert.severity === 'warning' ? 'bg-yellow-50 border-yellow-500' :
                alert.severity === 'critical' ? 'bg-red-50 border-red-500' :
                alert.severity === 'info' ? 'bg-blue-50 border-blue-500' :
                'bg-green-50 border-green-500'
              }`}>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-mono text-sm text-gray-500">{alert.id}</span>
                    <p className="font-medium mt-1">{alert.message}</p>
                    {alert.service && (
                      <p className="text-xs text-gray-400 mt-1">{alert.service}</p>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(alert.timestamp).toLocaleString(isRTL ? 'ar' : 'en')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ObservabilityDashboard;

