/**
 * لوحة إدارة المنصة - Platform Management Dashboard
 * إدارة الويب والاتصالات والتكاملات والبنية والجودة والأمن والمراقبة والمطورين
 */

'use client';

import React from 'react';
import { AdminDashboard } from '../admin/AdminDashboard';
import { SecurityDashboard } from '../security/SecurityDashboard';
import { ObservabilityDashboard } from '../observability/ObservabilityDashboard';
import { DeveloperDashboard } from '../developer/DeveloperDashboard';
import { SSOTDashboard } from '../ssot/SSOTDashboard';
import { useIntegrations, useReleases } from '@/hooks/usePlatform';

interface PlatformDashboardProps {
  locale: string;
  activeTab: string;
}

export function PlatformDashboard({ locale, activeTab }: PlatformDashboardProps) {
  const isRTL = locale === 'ar';

  // Render merged dashboard content based on active tab
  const renderTabContent = () => {
    // Merged dashboards tabs
    if (activeTab === 'TAB_PLATFORM_ADMIN') {
      return <AdminDashboard locale={locale} activeTab="TAB_ADMIN_OVERVIEW" />;
    }
    if (activeTab === 'TAB_PLATFORM_SECURITY') {
      return <SecurityDashboard locale={locale} activeTab="TAB_SEC_IDENTITY" />;
    }
    if (activeTab === 'TAB_PLATFORM_OBSERVABILITY') {
      return <ObservabilityDashboard locale={locale} activeTab="TAB_OBS_HEALTH" />;
    }
    if (activeTab === 'TAB_PLATFORM_DEVELOPER') {
      return <DeveloperDashboard locale={locale} activeTab="TAB_DEV_API_SPECS" />;
    }
    if (activeTab === 'TAB_PLATFORM_SSOT') {
      return <SSOTDashboard locale={locale} activeTab="TAB_SSOT_REGISTRY" />;
    }

    // Original platform management tabs
    if (activeTab === 'TAB_PLATFORM_WEB') {
      return <WebContentTab locale={locale} isRTL={isRTL} />;
    }
    if (activeTab === 'TAB_PLATFORM_COMMS') {
      return <CommunicationsTab locale={locale} isRTL={isRTL} />;
    }
    if (activeTab === 'TAB_PLATFORM_INTG') {
      return <IntegrationsTab locale={locale} isRTL={isRTL} />;
    }
    if (activeTab === 'TAB_PLATFORM_IAM') {
      return <IAMTab locale={locale} isRTL={isRTL} />;
    }
    if (activeTab === 'TAB_PLATFORM_INFRA') {
      return <InfrastructureTab locale={locale} isRTL={isRTL} />;
    }
    if (activeTab === 'TAB_PLATFORM_QA') {
      return <QualityTab locale={locale} isRTL={isRTL} />;
    }
    if (activeTab === 'TAB_PLATFORM_RISK') {
      return <RiskTab locale={locale} isRTL={isRTL} />;
    }
    if (activeTab === 'TAB_PLATFORM_LEGAL') {
      return <LegalTab locale={locale} isRTL={isRTL} />;
    }
    if (activeTab === 'TAB_PLATFORM_CATALOGS') {
      return <CatalogsTab locale={locale} isRTL={isRTL} />;
    }

    // Default to Admin overview
    return <AdminDashboard locale={locale} activeTab="TAB_ADMIN_OVERVIEW" />;
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// Original Platform Management Tabs
function WebContentTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الويب والمحتوى' : 'Web & Content'}
        </h3>
        <p className="text-gray-600">{isRTL ? 'محتوى قيد التطوير' : 'Content under development'}</p>
      </div>
    </div>
  );
}

function CommunicationsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'القنوات والاتصالات' : 'Channels & Communications'}
        </h3>
        <p className="text-gray-600">{isRTL ? 'محتوى قيد التطوير' : 'Content under development'}</p>
      </div>
    </div>
  );
}

function IntegrationsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { integrations, loading } = useIntegrations();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'التكاملات والمزوّدات' : 'Integrations & Providers'}
          </h3>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الخدمة' : 'Service'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المزوّد' : 'Provider'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'آخر مزامنة' : 'Last Sync'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'جاري التحميل...' : 'Loading...'}
                </td>
              </tr>
            ) : integrations.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'لا توجد تكاملات' : 'No integrations'}
                </td>
              </tr>
            ) : (
              integrations.map((integration) => (
                <tr key={integration.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{integration.name}</td>
                  <td className="px-6 py-4 text-gray-500">{integration.type}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      integration.status === 'active' ? 'bg-green-100 text-green-700' : 
                      integration.status === 'error' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {integration.status === 'active' ? (isRTL ? 'نشط' : 'Active') : 
                       integration.status === 'error' ? (isRTL ? 'خطأ' : 'Error') :
                       (isRTL ? 'غير نشط' : 'Inactive')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {integration.last_sync ? new Date(integration.last_sync).toLocaleString(isRTL ? 'ar' : 'en') : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function IAMTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الهوية المؤسسية' : 'Identity & Access'}
        </h3>
        <p className="text-gray-600">{isRTL ? 'محتوى قيد التطوير' : 'Content under development'}</p>
      </div>
    </div>
  );
}

function InfrastructureTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { releases, loading } = useReleases();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الإصدارات الأخيرة' : 'Recent Releases'}
        </h3>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
          </div>
        ) : releases.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            {isRTL ? 'لا توجد إصدارات' : 'No releases'}
          </div>
        ) : (
          <div className="space-y-4">
            {releases.map((release) => (
              <div key={release.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">{release.version}</span>
                  </div>
                  <div>
                    <p className="font-medium">{release.version}</p>
                    <p className="text-sm text-gray-500">{release.description || '—'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    release.status === 'deployed' ? 'bg-green-100 text-green-700' :
                    release.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {release.status === 'deployed' ? (isRTL ? 'منشور' : 'Deployed') :
                     release.status === 'pending' ? (isRTL ? 'قيد الانتظار' : 'Pending') :
                     (isRTL ? 'تم التراجع' : 'Rolled Back')}
                  </span>
                  <p className="text-sm text-gray-500 mt-1">
                    {release.deployed_at ? new Date(release.deployed_at).toLocaleDateString() : '—'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function QualityTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الجودة والحواجز' : 'Quality & Gates'}
        </h3>
        <p className="text-gray-600">{isRTL ? 'محتوى قيد التطوير' : 'Content under development'}</p>
      </div>
    </div>
  );
}

function RiskTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'المخاطر والنزاعات' : 'Risk & Disputes'}
        </h3>
        <p className="text-gray-600">{isRTL ? 'محتوى قيد التطوير' : 'Content under development'}</p>
      </div>
    </div>
  );
}

function LegalTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'القانونية والضرائب' : 'Legal & Tax'}
        </h3>
        <p className="text-gray-600">{isRTL ? 'محتوى قيد التطوير' : 'Content under development'}</p>
      </div>
    </div>
  );
}

function CatalogsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'القوائم المرجعية' : 'Reference Catalogs'}
        </h3>
        <p className="text-gray-600">{isRTL ? 'محتوى قيد التطوير' : 'Content under development'}</p>
      </div>
    </div>
  );
}

export default PlatformDashboard;
