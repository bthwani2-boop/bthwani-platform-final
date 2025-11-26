/**
 * تاب إدارة الخدمات - لوحة الحوكمة والمنصة
 */

import React, { useState } from 'react';
import { useGovServices } from '@/hooks/useGovPlatform';
import type { ServiceGovernance } from '@/hooks/useGovPlatform';

interface GovServicesTabProps {
  locale: string;
  isRTL: boolean;
}

export function GovServicesTab({ locale, isRTL }: GovServicesTabProps) {
  const { services, loading, error, updateService } = useGovServices();
  const [selectedService, setSelectedService] = useState<ServiceGovernance | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleServiceUpdate = async (serviceCode: string, updates: Partial<ServiceGovernance>) => {
    setIsUpdating(true);
    try {
      await updateService(serviceCode, updates);
    } finally {
      setIsUpdating(false);
    }
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy': return 'bg-green-100 text-green-700';
      case 'degraded': return 'bg-yellow-100 text-yellow-700';
      case 'down': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getParityColor = (status: string) => {
    switch (status) {
      case 'ok': return 'bg-green-100 text-green-700';
      case 'needs_sync': return 'bg-yellow-100 text-yellow-700';
      case 'conflict': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center justify-center">
            <div className="text-gray-500">{isRTL ? 'جاري تحميل الخدمات...' : 'Loading services...'}</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8">
          <div className="text-red-600">{isRTL ? 'خطأ في تحميل الخدمات' : 'Error loading services'}: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isRTL ? 'إدارة الخدمات' : 'Services Management'}
        </h1>
        <p className="text-gray-600">
          {isRTL ? 'إدارة حالة الخدمات وتفعيلها ومراقبة التطابق' : 'Manage service status, activation, and monitor parity'}
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {services.map((service) => (
          <div key={service.code} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Service Header */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{service.name}</h3>
                  <p className="text-sm text-gray-500">Code: {service.code}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getHealthColor(service.health)}`}>
                    {service.health === 'healthy' ? (isRTL ? 'صحي' : 'Healthy') :
                     service.health === 'degraded' ? (isRTL ? 'متدهور' : 'Degraded') :
                     (isRTL ? 'معطل' : 'Down')}
                  </span>
                </div>
              </div>
            </div>

            {/* Service Details */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {isRTL ? 'الإصدار' : 'Version'}
                  </p>
                  <p className="text-sm text-gray-900">{service.version}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {isRTL ? 'آخر نشر' : 'Last Deploy'}
                  </p>
                  <p className="text-sm text-gray-900">
                    {new Date(service.last_deploy).toLocaleDateString(isRTL ? 'ar' : 'en')}
                  </p>
                </div>
              </div>

              {/* Enabled Surfaces */}
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">
                  {isRTL ? 'الأسطح المفعلة' : 'Enabled Surfaces'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {['app-user', 'web', 'partner', 'admin'].map((surface) => (
                    <label key={surface} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={service.enabled_surfaces.includes(surface)}
                        onChange={(e) => {
                          const newSurfaces = e.target.checked
                            ? [...service.enabled_surfaces, surface]
                            : service.enabled_surfaces.filter(s => s !== surface);
                          handleServiceUpdate(service.code, { enabled_surfaces: newSurfaces });
                        }}
                        disabled={isUpdating}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700 capitalize">{surface}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Parity Status */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {isRTL ? 'حالة التطابق' : 'Parity Status'}
                  </p>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getParityColor(service.parity_status)}`}>
                    {service.parity_status === 'ok' ? (isRTL ? 'موافق' : 'OK') :
                     service.parity_status === 'needs_sync' ? (isRTL ? 'يحتاج مزامنة' : 'Needs Sync') :
                     (isRTL ? 'تعارض' : 'Conflict')}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedService(service)}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {isRTL ? 'التفاصيل' : 'Details'}
                </button>
              </div>

              {/* Guards Status */}
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">
                  {isRTL ? 'حالة الحراس' : 'Guards Status'}
                </p>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${service.guards_status.ledger ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-xs text-gray-600">Ledger</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${service.guards_status.webhook ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-xs text-gray-600">Webhook</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${service.guards_status.trace ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-xs text-gray-600">Trace</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Service Details Modal */}
      {selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  {isRTL ? 'تفاصيل الخدمة' : 'Service Details'}: {selectedService.name}
                </h2>
                <button
                  onClick={() => setSelectedService(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {isRTL ? 'معلومات أساسية' : 'Basic Information'}
                  </h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-600">{isRTL ? 'الكود' : 'Code'}</dt>
                      <dd className="text-sm text-gray-900">{selectedService.code}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-600">{isRTL ? 'الاسم' : 'Name'}</dt>
                      <dd className="text-sm text-gray-900">{selectedService.name}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-600">{isRTL ? 'الإصدار' : 'Version'}</dt>
                      <dd className="text-sm text-gray-900">{selectedService.version}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-600">{isRTL ? 'الحالة' : 'Health'}</dt>
                      <dd className="text-sm">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getHealthColor(selectedService.health)}`}>
                          {selectedService.health}
                        </span>
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {isRTL ? 'حالة التطابق' : 'Parity Status'}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${getParityColor(selectedService.parity_status)}`}>
                        {selectedService.parity_status}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-600">
                        {isRTL ? 'الأسطح المطبقة' : 'Applied Surfaces'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedService.enabled_surfaces.map(surface => (
                          <span key={surface} className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                            {surface}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Guards Detailed Status */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {isRTL ? 'حالة الحراس التفصيلية' : 'Detailed Guards Status'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">Ledger</span>
                      <div className={`w-3 h-3 rounded-full ${selectedService.guards_status.ledger ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    </div>
                    <p className="text-sm text-gray-600">
                      {selectedService.guards_status.ledger
                        ? (isRTL ? 'الحراس المالية نشطة' : 'Financial guards active')
                        : (isRTL ? 'الحراس المالية معطلة' : 'Financial guards disabled')
                      }
                    </p>
                  </div>

                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">Webhook</span>
                      <div className={`w-3 h-3 rounded-full ${selectedService.guards_status.webhook ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    </div>
                    <p className="text-sm text-gray-600">
                      {selectedService.guards_status.webhook
                        ? (isRTL ? 'حراس Webhook نشطة' : 'Webhook guards active')
                        : (isRTL ? 'حراس Webhook معطلة' : 'Webhook guards disabled')
                      }
                    </p>
                  </div>

                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">Trace</span>
                      <div className={`w-3 h-3 rounded-full ${selectedService.guards_status.trace ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    </div>
                    <p className="text-sm text-gray-600">
                      {selectedService.guards_status.trace
                        ? (isRTL ? 'حراس التتبع نشطة' : 'Trace guards active')
                        : (isRTL ? 'حراس التتبع معطلة' : 'Trace guards disabled')
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setSelectedService(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {isRTL ? 'إغلاق' : 'Close'}
              </button>
              <button
                onClick={() => handleServiceUpdate(selectedService.code, { parity_status: 'ok' })}
                disabled={isUpdating}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isUpdating ? (isRTL ? 'جاري التحديث...' : 'Updating...') : (isRTL ? 'تحديث التطابق' : 'Update Parity')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
