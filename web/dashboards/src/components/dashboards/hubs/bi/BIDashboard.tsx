/**
 * لوحة التحليلات والبيانات - Business Intelligence & Analytics Dashboard
 * كيانات ومستودعات واستعلامات وتقارير وذكاء الأعمال
 * Renamed from DataDashboard to BIDashboard on 2025-12-04 for SSOT standardization
 */

'use client';

import React from 'react';
import {
  useDataStats,
  useDataEntities,
  useDataWarehouses,
  useDataQueries,
  useBIReports as useReports,
  useBIAnalytics,
  useDataGovernance,
} from '@/hooks/useBI';

interface BIDashboardProps {
  locale: string;
  activeTab: string;
}

export function BIDashboard({ locale, activeTab }: BIDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_DATA_ENTITIES':
        return <EntitiesTab locale={locale} isRTL={isRTL} />;
      case 'TAB_DATA_WAREHOUSES':
        return <WarehousesTab locale={locale} isRTL={isRTL} />;
      case 'TAB_DATA_QUERIES':
        return <QueriesTab locale={locale} isRTL={isRTL} />;
      case 'TAB_DATA_BI':
        return <BITab locale={locale} isRTL={isRTL} />;
      case 'TAB_DATA_GOVERNANCE':
        return <GovernanceTab locale={locale} isRTL={isRTL} />;
      default:
        return <EntitiesTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// Tab: الكيانات - Entities
function EntitiesTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { stats, loading: statsLoading } = useDataStats();
  const { entities, loading: entitiesLoading } = useDataEntities();

  if (statsLoading || entitiesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const dataStats = [
    { 
      label: isRTL ? 'إجمالي السجلات' : 'Total Records', 
      value: stats ? `${(stats.total_records / 1000000).toFixed(1)}M` : '0', 
      icon: '📊' 
    },
    { 
      label: isRTL ? 'عدد الكيانات' : 'Total Entities', 
      value: entities?.length || 0, 
      icon: '🗄️' 
    },
    { 
      label: isRTL ? 'استعلامات اليوم' : 'Today Queries', 
      value: stats?.today_queries.toLocaleString() || '0', 
      icon: '🔍' 
    },
    { 
      label: isRTL ? 'مستودعات البيانات' : 'Data Warehouses', 
      value: '4', 
      icon: '💾' 
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {dataStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-sm text-gray-500">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Entities Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'الكيانات' : 'Data Entities'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ كيان جديد' : '+ New Entity'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاسم' : 'Name'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'النوع' : 'Type'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'عدد السجلات' : 'Records'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'آخر تحديث' : 'Last Updated'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {entities.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد كيانات' : 'No entities'}
                  </td>
                </tr>
              ) : (
                entities.map((entity) => (
                  <tr key={entity.id} className="hover:bg-gray-50 cursor-pointer">
                    <td className="px-4 py-3 font-medium">{entity.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{entity.type}</td>
                    <td className="px-4 py-3 font-medium">{entity.record_count.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(entity.last_updated).toLocaleDateString(isRTL ? 'ar' : 'en')}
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

// Tab: المستودعات - Warehouses
function WarehousesTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { warehouses, loading } = useDataWarehouses();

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
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {isRTL ? 'مستودعات البيانات' : 'Data Warehouses'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {warehouses.map((warehouse) => (
            <div key={warehouse.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium">{warehouse.name}</h3>
                <div className={`w-2 h-2 rounded-full ${
                  warehouse.status === 'connected' ? 'bg-green-500' :
                  warehouse.status === 'error' ? 'bg-red-500' :
                  'bg-gray-400'
                }`}></div>
              </div>
              <p className="text-sm text-gray-600 mb-2">{warehouse.type}</p>
              {warehouse.record_count && (
                <p className="text-sm font-medium">
                  {isRTL ? 'السجلات' : 'Records'}: {warehouse.record_count.toLocaleString()}
                </p>
              )}
              {warehouse.size && (
                <p className="text-sm text-gray-500">
                  {isRTL ? 'الحجم' : 'Size'}: {warehouse.size}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Tab: الاستعلامات والتقارير - Queries & Reports
function QueriesTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { queries, loading: queriesLoading } = useDataQueries();
  const { reports, loading: reportsLoading } = useReports();

  if (queriesLoading || reportsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Queries */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'الاستعلامات الأخيرة' : 'Recent Queries'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ استعلام جديد' : '+ New Query'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاسم' : 'Name'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'وقت التنفيذ' : 'Execution Time'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'عدد الصفوف' : 'Rows'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'التاريخ' : 'Date'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {queries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد استعلامات' : 'No queries'}
                  </td>
                </tr>
              ) : (
                queries.map((query) => (
                  <tr key={query.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{query.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        query.status === 'success' ? 'bg-green-100 text-green-700' :
                        query.status === 'failed' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {query.status === 'success' ? (isRTL ? 'نجح' : 'Success') :
                         query.status === 'failed' ? (isRTL ? 'فشل' : 'Failed') :
                         (isRTL ? 'قيد التشغيل' : 'Running')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {query.execution_time ? `${query.execution_time}ms` : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm">{query.rows_returned || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {query.executed_at ? new Date(query.executed_at).toLocaleDateString(isRTL ? 'ar' : 'en') : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reports */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'التقارير' : 'Reports'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ تقرير جديد' : '+ New Report'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المعرف' : 'ID'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاسم' : 'Name'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'آخر تشغيل' : 'Last Run'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد تقارير' : 'No reports'}
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-sm">{report.id}</td>
                    <td className="px-4 py-3 font-medium">{report.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        report.status === 'completed' ? 'bg-green-100 text-green-700' :
                        report.status === 'running' ? 'bg-blue-100 text-blue-700' :
                        report.status === 'scheduled' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {report.status === 'completed' ? (isRTL ? 'مكتمل' : 'Completed') :
                         report.status === 'running' ? (isRTL ? 'قيد التشغيل' : 'Running') :
                         report.status === 'scheduled' ? (isRTL ? 'مجدول' : 'Scheduled') :
                         (isRTL ? 'فشل' : 'Failed')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {report.last_run ? new Date(report.last_run).toLocaleDateString(isRTL ? 'ar' : 'en') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-primary hover:text-primary/80 text-sm font-medium">
                        {isRTL ? 'تشغيل' : 'Run'}
                      </button>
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

// Tab: ذكاء الأعمال - Business Intelligence
function BITab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { dashboards, loading } = useBIAnalytics();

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
            {isRTL ? 'لوحات ذكاء الأعمال' : 'BI Dashboards'}
          </h2>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            {isRTL ? '+ لوحة جديدة' : '+ New Dashboard'}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dashboards.map((dashboard) => (
            <div key={dashboard.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
              <h3 className="font-medium mb-2">{dashboard.name}</h3>
              <p className="text-sm text-gray-600 mb-3">{dashboard.description || '—'}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{dashboard.widgets} {isRTL ? 'عنصر' : 'widgets'}</span>
                <span>•</span>
                <span className={`px-2 py-1 rounded-full ${
                  dashboard.status === 'published' ? 'bg-green-100 text-green-700' :
                  dashboard.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {dashboard.status === 'published' ? (isRTL ? 'منشور' : 'Published') :
                   dashboard.status === 'draft' ? (isRTL ? 'مسودة' : 'Draft') :
                   (isRTL ? 'مؤرشف' : 'Archived')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Tab: حوكمة البيانات - Data Governance
function GovernanceTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { policies, loading } = useDataGovernance();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const getPolicyTypeBadge = (type: string) => {
    const typeMap: Record<string, { label: string; color: string }> = {
      retention: { label: isRTL ? 'الاحتفاظ' : 'Retention', color: 'blue' },
      access: { label: isRTL ? 'الوصول' : 'Access', color: 'purple' },
      quality: { label: isRTL ? 'الجودة' : 'Quality', color: 'green' },
      privacy: { label: isRTL ? 'الخصوصية' : 'Privacy', color: 'orange' },
    };
    const { label, color } = typeMap[type] || typeMap.retention;
    const colorClasses: Record<string, string> = {
      blue: 'bg-blue-100 text-blue-700',
      purple: 'bg-purple-100 text-purple-700',
      green: 'bg-green-100 text-green-700',
      orange: 'bg-orange-100 text-orange-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses[color]}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {isRTL ? 'سياسات حوكمة البيانات' : 'Data Governance Policies'}
          </h2>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            {isRTL ? '+ سياسة جديدة' : '+ New Policy'}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map((policy) => (
            <div key={policy.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium">{policy.name}</h3>
                {getPolicyTypeBadge(policy.type)}
              </div>
              <p className="text-sm text-gray-600 mb-3">{policy.description || '—'}</p>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  policy.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {policy.status === 'active' ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'غير نشط' : 'Inactive')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default BIDashboard;
