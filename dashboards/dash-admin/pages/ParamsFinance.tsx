'use client';

import React, { useState, useEffect } from 'react';
import { DashboardShell } from '../../_shared/components/DashboardShell';
import { useTranslation } from 'react-i18next';

interface FinanceVar {
  key: string;
  value: string;
  description: string;
  scope?: string;
}

export default function ParamsFinancePage() {
  const { t, i18n } = useTranslation();
  const [vars, setVars] = useState<FinanceVar[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Fetch from /api/fin/config or runtime vars
    setVars([
      {
        key: 'VAR_VENDOR_SETTLEMENT_EXCEPTION_MIN_YER',
        value: '1000',
        description: 'الحد الأدنى لتسوية الشريك',
      },
      {
        key: 'VAR_RIDER_COD_CAP',
        value: '50000',
        description: 'الحد الأقصى لـ COD للكابتن',
      },
      {
        key: 'VAR_COD_FLOAT_MIN',
        value: '10000',
        description: 'الحد الأدنى لـ COD Float',
      },
      {
        key: 'VAR_COD_COVERAGE_RATIO',
        value: '1.2',
        description: 'نسبة تغطية COD',
      },
    ]);
    setLoading(false);
  }, []);

  return (
    <DashboardShell surface="admin" role="admin" screenId="admin.params.finance">
      <div className="p-6" dir={i18n.dir()}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">
            {t('admin.params.finance.title', 'متغيرات المالية')}
          </h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.params.key', 'المفتاح')}
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.params.value', 'القيمة')}
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.params.description', 'الوصف')}
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.params.actions', 'إجراءات')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {vars.map((varItem) => (
                  <tr key={varItem.key}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <code className="text-sm font-mono text-gray-900">{varItem.key}</code>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{varItem.value}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-500">{varItem.description}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900">
                        {t('admin.params.edit', 'تعديل')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

