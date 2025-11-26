/**
 * تاب الأمان - لوحة الحوكمة والمنصة
 */

import React from 'react';
import { useGovSecurityIntegrations } from '@/hooks/useGovPlatform';

interface GovSecurityTabProps {
  locale: string;
  isRTL: boolean;
}

export function GovSecurityTab({ locale, isRTL }: GovSecurityTabProps) {
  const { integrations, loading, error } = useGovSecurityIntegrations();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center justify-center">
            <div className="text-gray-500">{isRTL ? 'جاري تحميل التكاملات الأمنية...' : 'Loading security integrations...'}</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8">
          <div className="text-red-600">{isRTL ? 'خطأ في تحميل التكاملات الأمنية' : 'Error loading security integrations'}: {error}</div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'disabled': return 'bg-gray-100 text-gray-700';
      case 'test': return 'bg-blue-100 text-blue-700';
      case 'error': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isRTL ? 'التكاملات الأمنية والحماية' : 'Security Integrations & Protection'}
        </h1>
        <p className="text-gray-600">
          {isRTL ? 'إدارة التكاملات الأمنية وWebhooks والسياسات الأمنية' : 'Manage security integrations, webhooks, and security policies'}
        </p>
      </div>

      {/* Security Integrations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">
            {isRTL ? 'التكاملات الأمنية' : 'Security Integrations'}
          </h3>
        </div>

        <div className="divide-y divide-gray-200">
          {integrations.map((integration) => (
            <div key={integration.type} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-lg font-bold text-gray-600">
                      {integration.type.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">
                      {integration.type.toUpperCase()}
                    </h4>
                    <p className="text-sm text-gray-500">{integration.provider}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(integration.status)}`}>
                      {integration.status === 'active' ? (isRTL ? 'نشط' : 'Active') :
                       integration.status === 'disabled' ? (isRTL ? 'معطل' : 'Disabled') :
                       integration.status === 'test' ? (isRTL ? 'اختبار' : 'Test') :
                       (isRTL ? 'خطأ' : 'Error')}
                    </span>
                    {integration.last_success && (
                      <p className="text-xs text-gray-500 mt-1">
                        {isRTL ? 'آخر نجاح' : 'Last Success'}: {new Date(integration.last_success).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    {integration.error_count > 0 && (
                      <span className="text-xs text-red-600">
                        {integration.error_count} {isRTL ? 'أخطاء' : 'errors'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Policies */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {isRTL ? 'السياسات الأمنية' : 'Security Policies'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">
              {isRTL ? 'سياسة كلمة المرور' : 'Password Policy'}
            </h4>
            <p className="text-sm text-gray-600">
              {isRTL ? 'الحد الأدنى 12 حرف، تحتوي على أحرف كبيرة وصغيرة وأرقام' : 'Minimum 12 characters, must contain uppercase, lowercase, and numbers'}
            </p>
          </div>

          <div className="p-4 border border-gray-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">
              {isRTL ? 'قفل الحساب' : 'Account Lockout'}
            </h4>
            <p className="text-sm text-gray-600">
              {isRTL ? 'قفل الحساب بعد 5 محاولات فاشلة' : 'Lock account after 5 failed attempts'}
            </p>
          </div>

          <div className="p-4 border border-gray-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">
              Webhook Security
            </h4>
            <p className="text-sm text-gray-600">
              {isRTL ? 'HMAC مع 300 ثانية كحد أقصى لإعادة التشغيل' : 'HMAC with 300s maximum replay window'}
            </p>
          </div>

          <div className="p-4 border border-gray-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">
              {isRTL ? 'حماية البيانات' : 'Data Protection'}
            </h4>
            <p className="text-sm text-gray-600">
              {isRTL ? 'تشفير البيانات الحساسة وتسجيل الوصول' : 'Sensitive data encryption and access logging'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
