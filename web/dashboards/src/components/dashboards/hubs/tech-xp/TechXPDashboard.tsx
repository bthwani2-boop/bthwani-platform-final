/**
 * لوحة تجربة المطورين - Tech/Developer Experience Dashboard
 * مواصفات OpenAPI ومفاتيح API وبيئات اختبار
 * Renamed from DeveloperDashboard to TechXPDashboard on 2025-12-04 for SSOT standardization
 */

'use client';

import React from 'react';
import {
  useDeveloperStats,
  useAPIKeys,
  useAPISpecs,
  useEndpoints,
  useTestEnvironments,
  useAPIConsumption,
} from '@/hooks/useTechXP';

interface TechXPDashboardProps {
  locale: string;
  activeTab: string;
}

export function TechXPDashboard({ locale, activeTab }: TechXPDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_DEV_API_SPECS':
        return <APISpecsTab locale={locale} isRTL={isRTL} />;
      case 'TAB_DEV_API_ACCESS':
        return <APIAccessTab locale={locale} isRTL={isRTL} />;
      case 'TAB_DEV_TEST_ENV':
        return <TestEnvironmentsTab locale={locale} isRTL={isRTL} />;
      case 'TAB_DEV_CONSUMPTION':
        return <ConsumptionTab locale={locale} isRTL={isRTL} />;
      default:
        return <APISpecsTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// Tab: مواصفات API - API Specs
function APISpecsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { stats, loading: statsLoading } = useDeveloperStats();
  const { specs, loading: specsLoading } = useAPISpecs();

  if (statsLoading || specsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const apiStats = [
    { 
      label: isRTL ? 'طلبات API اليوم' : 'API Requests Today', 
      value: stats ? `${(stats.api_requests_today / 1000000).toFixed(1)}M` : '0', 
      icon: '📡' 
    },
    { 
      label: isRTL ? 'مواصفات API' : 'API Specs', 
      value: specs?.length || 0, 
      icon: '📋' 
    },
    { 
      label: isRTL ? 'نقاط النهاية' : 'Endpoints', 
      value: stats?.endpoints.toString() || '0', 
      icon: '🔗' 
    },
    { 
      label: isRTL ? 'معدل النجاح' : 'Success Rate', 
      value: stats ? `${stats.success_rate}%` : '0%', 
      icon: '✅' 
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {apiStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-sm text-gray-500">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* API Documentation */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">{isRTL ? 'وثائق API' : 'API Documentation'}</h3>
            <p className="opacity-80">{isRTL ? 'OpenAPI 3.0 Specification' : 'OpenAPI 3.0 Specification'}</p>
          </div>
          <button className="px-4 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
            {isRTL ? 'عرض الوثائق' : 'View Docs'}
          </button>
        </div>
      </div>

      {/* API Specs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'مواصفات API' : 'API Specifications'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ مواصفات جديدة' : '+ New Spec'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاسم' : 'Name'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الإصدار' : 'Version'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'التنسيق' : 'Format'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'نقاط النهاية' : 'Endpoints'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {specs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد مواصفات' : 'No specs'}
                  </td>
                </tr>
              ) : (
                specs.map((spec) => (
                  <tr key={spec.id} className="hover:bg-gray-50 cursor-pointer">
                    <td className="px-4 py-3 font-medium">{spec.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{spec.version}</td>
                    <td className="px-4 py-3 text-sm">{spec.format.toUpperCase()}</td>
                    <td className="px-4 py-3 font-medium">{spec.endpoints_count}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        spec.status === 'published' ? 'bg-green-100 text-green-700' :
                        spec.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {spec.status === 'published' ? (isRTL ? 'منشور' : 'Published') :
                         spec.status === 'draft' ? (isRTL ? 'مسودة' : 'Draft') :
                         (isRTL ? 'مهجور' : 'Deprecated')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Tab: وصول API - API Access
function APIAccessTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { keys, loading: keysLoading } = useAPIKeys();
  const { endpoints, loading: endpointsLoading } = useEndpoints();

  if (keysLoading || endpointsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* API Keys */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'مفاتيح API' : 'API Keys'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ مفتاح جديد' : '+ New Key'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاسم' : 'Name'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المفتاح' : 'Key'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاستخدام' : 'Usage'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {keys.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد مفاتيح API' : 'No API keys'}
                  </td>
                </tr>
              ) : (
                keys.map((key) => (
                  <tr key={key.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{key.name}</td>
                    <td className="px-4 py-3 font-mono text-sm text-gray-500">{key.key}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        key.status === 'active' ? 'bg-green-100 text-green-700' :
                        key.status === 'revoked' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {key.status === 'active' ? (isRTL ? 'نشط' : 'Active') :
                         key.status === 'revoked' ? (isRTL ? 'ملغي' : 'Revoked') :
                         (isRTL ? 'منتهي' : 'Expired')}
                      </span>
                    </td>
                    <td className="px-4 py-3">{key.calls.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <button className="text-primary hover:text-primary/80 text-sm font-medium">
                        {isRTL ? 'إدارة' : 'Manage'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Endpoints */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'أكثر النقاط استخداماً' : 'Top Endpoints'}
        </h3>
        <div className="space-y-3">
          {endpoints.slice(0, 10).map((endpoint) => (
            <div key={endpoint.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 text-xs font-bold rounded ${
                  endpoint.method === 'GET' ? 'bg-green-100 text-green-700' :
                  endpoint.method === 'POST' ? 'bg-blue-100 text-blue-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {endpoint.method}
                </span>
                <span className="font-mono text-sm">{endpoint.path}</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>{endpoint.calls.toLocaleString()} {isRTL ? 'طلب' : 'calls'}</span>
                <span>{endpoint.avg_latency}ms</span>
                <span className="text-green-600">{endpoint.success_rate}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Tab: بيئات الاختبار - Test Environments
function TestEnvironmentsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { environments, loading } = useTestEnvironments();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {isRTL ? 'بيئات الاختبار' : 'Test Environments'}
          </h2>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            {isRTL ? '+ بيئة جديدة' : '+ New Environment'}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {environments.map((env) => (
            <div key={env.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium">{env.name}</h3>
                <div className={`w-2 h-2 rounded-full ${
                  env.status === 'active' ? 'bg-green-500' :
                  env.status === 'maintenance' ? 'bg-yellow-500' :
                  'bg-gray-400'
                }`}></div>
              </div>
              <p className="text-sm text-gray-600 mb-2 font-mono">{env.url}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{isRTL ? 'إصدار API' : 'API Version'}: {env.api_version}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Tab: الاستهلاك - Consumption
function ConsumptionTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { consumption, loading } = useAPIConsumption();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          {isRTL ? 'مقاييس الاستهلاك' : 'Consumption Metrics'}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الفترة' : 'Period'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الطلبات' : 'Requests'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الأخطاء' : 'Errors'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'متوسط زمن الاستجابة' : 'Avg Latency'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المستخدمون الفريدون' : 'Unique Users'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {consumption.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد بيانات' : 'No data'}
                  </td>
                </tr>
              ) : (
                consumption.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{item.period}</td>
                    <td className="px-4 py-3">{item.requests.toLocaleString()}</td>
                    <td className="px-4 py-3 text-red-600">{item.errors.toLocaleString()}</td>
                    <td className="px-4 py-3">{item.avg_latency}ms</td>
                    <td className="px-4 py-3">{item.unique_users.toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default TechXPDashboard;
