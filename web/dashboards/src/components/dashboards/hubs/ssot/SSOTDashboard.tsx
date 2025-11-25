/**
 * لوحة SSoT Viewer - SSOT Dashboard
 * عرض ومراجعة SSoT Registry والقرارات والقطع الأثرية
 */

'use client';

import React from 'react';
import {
  useSSOTDecisions,
  useGuardsReport,
  useSSOTIndex,
  useRegistryChats,
  useSnapshots,
} from '@/hooks/useSSOT';

interface SSOTDashboardProps {
  locale: string;
  activeTab: string;
}

export function SSOTDashboard({ locale, activeTab }: SSOTDashboardProps) {
  const isRTL = locale === 'ar';
  const { index, loading: indexLoading } = useSSOTIndex();
  const { decisions, loading: decisionsLoading } = useSSOTDecisions();
  const { report, loading: guardsLoading } = useGuardsReport();

  if (indexLoading || decisionsLoading || guardsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const registryItems = index?.artifacts || [];

  return (
    <div className="space-y-6">
      {/* SSoT Overview */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
            <span className="text-3xl">📚</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold">SSoT Registry</h2>
            <p className="opacity-90">{isRTL ? 'مصدر الحقيقة الوحيد للمنصة' : 'Single Source of Truth for the Platform'}</p>
          </div>
        </div>
        <div className="mt-4 flex gap-6">
          <div>
            <p className="text-sm opacity-80">{isRTL ? 'قطع أثرية' : 'Artifacts'}</p>
            <p className="text-xl font-bold">5</p>
          </div>
          <div>
            <p className="text-sm opacity-80">{isRTL ? 'قرارات ADR' : 'ADR Decisions'}</p>
            <p className="text-xl font-bold">4</p>
          </div>
          <div>
            <p className="text-sm opacity-80">{isRTL ? 'نسبة التطابق' : 'Parity Ratio'}</p>
            <p className="text-xl font-bold">98.5%</p>
          </div>
        </div>
      </div>

      {/* Registry Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'سجل القطع الأثرية' : 'Artifacts Registry'}
          </h3>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الملف' : 'File'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'النوع' : 'Type'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الإصدار' : 'Version'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'آخر تحديث' : 'Last Updated'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {registryItems.map((item, index) => (
              <tr key={index} className="hover:bg-gray-50 cursor-pointer">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">📄</span>
                    <span className="font-mono text-sm">{item.key}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                    {item.type}
                  </span>
                </td>
                <td className="px-6 py-4 font-mono text-sm">{item.version}</td>
                <td className="px-6 py-4 text-gray-500">{item.lastUpdated}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    item.status === 'valid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {item.status === 'valid' ? (isRTL ? 'صالح' : 'Valid') : (isRTL ? 'تحذير' : 'Warning')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ADR Decisions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'سجل القرارات المعمارية (ADR)' : 'Architecture Decision Records (ADR)'}
          </h3>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'العنوان' : 'Title'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'التاريخ' : 'Date'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {decisions.map((decision) => (
              <tr key={decision.id} className="hover:bg-gray-50 cursor-pointer">
                <td className="px-6 py-4 font-mono text-sm">{decision.id}</td>
                <td className="px-6 py-4 font-medium">{decision.title}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    decision.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {decision.status === 'approved' ? (isRTL ? 'موافق' : 'Approved') : (isRTL ? 'قيد المراجعة' : 'Pending')}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-500">{decision.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SSOTDashboard;

