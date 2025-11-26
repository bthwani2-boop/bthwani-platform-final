/**
 * تاب الحوكمة و SSoT - لوحة الحوكمة والمنصة
 */

import React from 'react';
import { useGovSSOTDecisions } from '@/hooks/useGovPlatform';

interface GovSSOTTabProps {
  locale: string;
  isRTL: boolean;
}

export function GovSSOTTab({ locale, isRTL }: GovSSOTTabProps) {
  const { decisions, loading, error } = useGovSSOTDecisions();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center justify-center">
            <div className="text-gray-500">{isRTL ? 'جاري تحميل القرارات...' : 'Loading decisions...'}</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8">
          <div className="text-red-600">{isRTL ? 'خطأ في تحميل القرارات' : 'Error loading decisions'}: {error}</div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-700';
      case 'draft': return 'bg-blue-100 text-blue-700';
      case 'locked': return 'bg-purple-100 text-purple-700';
      case 'superseded': return 'bg-orange-100 text-orange-700';
      case 'purged': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isRTL ? 'سجل القرارات DEC/ADR وإدارة SSoT' : 'DEC/ADR Decisions Registry & SSoT Management'}
        </h1>
        <p className="text-gray-600">
          {isRTL ? 'إدارة قرارات SSoT والانتشار والتطابق' : 'Manage SSoT decisions, propagation, and parity'}
        </p>
      </div>

      {/* Decisions List */}
      <div className="space-y-4">
        {decisions.map((decision) => (
          <div key={decision.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{decision.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{decision.description}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(decision.status)}`}>
                    {decision.status === 'approved' ? (isRTL ? 'معتمد' : 'Approved') :
                     decision.status === 'draft' ? (isRTL ? 'مسودة' : 'Draft') :
                     decision.status === 'locked' ? (isRTL ? 'مغلق' : 'Locked') :
                     decision.status === 'superseded' ? (isRTL ? 'مستبدل' : 'Superseded') :
                     (isRTL ? 'محذوف' : 'Purged')}
                  </span>
                  <span className="text-sm text-gray-500">
                    {decision.type === 'service' ? (isRTL ? 'خدمة' : 'Service') :
                     decision.type === 'dashboard' ? (isRTL ? 'لوحة' : 'Dashboard') :
                     decision.type === 'finance' ? (isRTL ? 'مالية' : 'Finance') :
                     (isRTL ? 'عام' : 'Global')}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">
                    {isRTL ? 'تاريخ الإنشاء' : 'Created Date'}
                  </p>
                  <p className="text-sm text-gray-900">
                    {new Date(decision.created_at).toLocaleDateString(isRTL ? 'ar' : 'en')}
                  </p>
                </div>

                {decision.approved_at && (
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-2">
                      {isRTL ? 'تاريخ الاعتماد' : 'Approved Date'}
                    </p>
                    <p className="text-sm text-gray-900">
                      {new Date(decision.approved_at).toLocaleDateString(isRTL ? 'ar' : 'en')}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">
                    {isRTL ? 'الملفات المرفقة' : 'Attached Files'}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {decision.files.map((file, index) => (
                      <span key={index} className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                        {file.type.toUpperCase()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
