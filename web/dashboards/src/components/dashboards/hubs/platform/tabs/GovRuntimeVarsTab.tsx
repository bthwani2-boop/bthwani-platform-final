/**
 * تاب متغيرات التشغيل - لوحة الحوكمة والمنصة
 */

import React from 'react';
import { useGovRuntimeVars } from '@/hooks/useGovPlatform';

interface GovRuntimeVarsTabProps {
  locale: string;
  isRTL: boolean;
}

export function GovRuntimeVarsTab({ locale, isRTL }: GovRuntimeVarsTabProps) {
  const { vars, loading, error } = useGovRuntimeVars();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center justify-center">
            <div className="text-gray-500">{isRTL ? 'جاري تحميل المتغيرات...' : 'Loading variables...'}</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8">
          <div className="text-red-600">{isRTL ? 'خطأ في تحميل المتغيرات' : 'Error loading variables'}: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isRTL ? 'كتالوج متغيرات التشغيل' : 'Runtime Variables Catalog'}
        </h1>
        <p className="text-gray-600">
          {isRTL ? 'استعراض وإدارة متغيرات النظام مع الحماية والتدقيق' : 'Browse and manage system variables with protection and auditing'}
        </p>
      </div>

      {/* Variables Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'المفتاح' : 'Key'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'القيمة' : 'Value'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'النطاق' : 'Scope'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'النوع' : 'Type'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'آخر تحديث' : 'Last Modified'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {vars.map((variable) => (
                <tr key={variable.key} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{variable.key}</div>
                    {variable.sensitive && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                        {isRTL ? 'حساس' : 'Sensitive'}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {variable.sensitive ? '••••••••' : variable.value}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                      {variable.scope}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{variable.type}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(variable.last_modified).toLocaleDateString(isRTL ? 'ar' : 'en')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
