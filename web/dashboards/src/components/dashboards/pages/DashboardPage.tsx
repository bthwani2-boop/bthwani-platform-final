/**
 * صفحة Dashboard ديناميكية
 * تعرض محتوى أي لوحة بناءً على hubId
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { checkDashboardAccess } from '../utils/rbac';
import iaMapData from '@/IA_MAP.json';

// Import Dashboard Components
import { AdminDashboard } from '../hubs/admin/AdminDashboard';
import { OpsDashboard } from '../hubs/ops/OpsDashboard';
import { FinanceDashboard } from '../hubs/finance/FinanceDashboard';
import { SupportDashboard } from '../hubs/support/SupportDashboard';
import { MarketingDashboard } from '../hubs/marketing/MarketingDashboard';
import { HRDashboard } from '../hubs/hr/HRDashboard';
import { ObservabilityDashboard } from '../hubs/observability/ObservabilityDashboard';
import { SecurityDashboard } from '../hubs/security/SecurityDashboard';
import { DataDashboard } from '../hubs/data/DataDashboard';
import { DeveloperDashboard } from '../hubs/developer/DeveloperDashboard';
import { FleetDashboard } from '../hubs/fleet/FleetDashboard';
import { PartnerDashboard } from '../hubs/partner/PartnerDashboard';
import { SSOTDashboard } from '../hubs/ssot/SSOTDashboard';
import { ServicesDashboard } from '../hubs/services/ServicesDashboard';
import { PlatformDashboard } from '../hubs/platform/PlatformDashboard';
import { RepositoryDashboard } from '../hubs/repository/RepositoryDashboard';
import { ProductsDashboard } from '../hubs/products/ProductsDashboard';

const iaMap = iaMapData as {
  structure: {
    dashboards: Array<{
      hub_id: string;
      name_ar: string;
      name_en: string;
      icon: string;
      description_ar?: string;
      description_en?: string;
      rbac_required?: string[];
      services?: string[];
      tabs?: Array<{
        tab_id: string;
        name_ar: string;
        name_en: string;
        service?: string;
        screens?: string[];
      }>;
    }>;
  };
};

interface DashboardPageProps {
  hubId: string;
  userRoles?: string[];
  locale?: string;
}

export default function DashboardPage({
  hubId,
  userRoles = [],
  locale = 'en',
}: DashboardPageProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const isRTL = locale === 'ar' || i18n.dir() === 'rtl';

  // Find dashboard from IA_MAP
  const dashboard = iaMap.structure.dashboards.find((d) => d.hub_id === hubId);

  // Check access
  const accessCheck = dashboard
    ? checkDashboardAccess(dashboard.rbac_required, userRoles)
    : { hasAccess: false, warning: 'Dashboard not found' };

  // Set default tab
  useEffect(() => {
    if (dashboard?.tabs && dashboard.tabs.length > 0 && !activeTab) {
      setActiveTab(dashboard.tabs[0].tab_id);
    }
  }, [dashboard, activeTab]);

  // Redirect if no access
  useEffect(() => {
    if (!accessCheck.hasAccess) {
      // يمكن إعادة التوجيه أو عرض رسالة خطأ
      console.warn('Access denied:', accessCheck.warning);
    }
  }, [accessCheck]);

  if (!dashboard) {
    return (
      <div className="p-6" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <h2 className="text-xl font-bold text-red-800 mb-2">
              {isRTL ? 'لوحة غير موجودة' : 'Dashboard Not Found'}
            </h2>
            <p className="text-red-600">
              {isRTL ? `اللوحة "${hubId}" غير موجودة` : `Dashboard "${hubId}" not found`}
            </p>
            <button
              onClick={() => router.push('/dashboards')}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              {isRTL ? 'العودة للوحات' : 'Back to Dashboards'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!accessCheck.hasAccess) {
    return (
      <div className="p-6" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="max-w-7xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <svg
              className="w-16 h-16 text-yellow-600 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <h2 className="text-xl font-bold text-yellow-800 mb-2">
              {isRTL ? 'لا يوجد وصول' : 'Access Denied'}
            </h2>
            <p className="text-yellow-700 mb-4">{accessCheck.warning}</p>
            <button
              onClick={() => router.push('/dashboards')}
              className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
            >
              {isRTL ? 'العودة للوحات' : 'Back to Dashboards'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const name = isRTL ? dashboard.name_ar : dashboard.name_en;
  const description = isRTL ? dashboard.description_ar : dashboard.description_en;

  return (
    <div className="p-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <span className="text-2xl">{getIconEmoji(dashboard.icon)}</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{name}</h1>
              {description && <p className="text-gray-600 mt-1">{description}</p>}
            </div>
          </div>

          {/* Services Badge */}
          {dashboard.services && dashboard.services.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {dashboard.services.slice(0, 5).map((service) => (
                <span
                  key={service}
                  className="px-3 py-1 text-sm font-medium bg-gray-100 text-gray-700 rounded-full"
                >
                  {service}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Tabs */}
        {dashboard.tabs && dashboard.tabs.length > 0 && (
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8" aria-label="Tabs">
                {dashboard.tabs.map((tab) => {
                  const tabName = isRTL ? tab.name_ar : tab.name_en;
                  const isActive = activeTab === tab.tab_id;

                  return (
                    <button
                      key={tab.tab_id}
                      onClick={() => setActiveTab(tab.tab_id)}
                      className={`
                        py-4 px-1 border-b-2 font-medium text-sm transition-colors
                        ${
                          isActive
                            ? 'border-primary text-primary'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }
                      `}
                    >
                      {tabName}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="bg-white rounded-lg shadow p-6">
          {renderDashboardContent(hubId, locale, activeTab || '')}
        </div>
      </div>
    </div>
  );
}

  // Render the appropriate dashboard component based on hubId
  function renderDashboardContent(hubId: string, locale: string, activeTab: string) {
    const dashboardComponents: Record<string, React.ReactNode> = {
      'HUB_DASH_ADMIN': <AdminDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_OPS': <OpsDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_FINANCE': <FinanceDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_SUPPORT': <SupportDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_MARKETING': <MarketingDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_HR': <HRDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_OBSERVABILITY': <ObservabilityDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_SECURITY': <SecurityDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_DATA': <DataDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_DEVELOPER': <DeveloperDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_FLEET': <FleetDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_PARTNER': <PartnerDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_SSOT': <SSOTDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_SERVICES': <ServicesDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_PLATFORM': <PlatformDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_REPOSITORY': <RepositoryDashboard locale={locale} activeTab={activeTab} />,
      'HUB_DASH_PRODUCTS': <ProductsDashboard locale={locale} activeTab={activeTab} />,
    };

    return dashboardComponents[hubId] || (
      <div className="text-center py-12 text-gray-500">
        {locale === 'ar' ? 'محتوى اللوحة قيد التطوير' : 'Dashboard content under development'}
    </div>
  );
}

function getIconEmoji(icon: string): string {
  const iconMap: Record<string, string> = {
    shield: '🛡️',
    operations: '⚙️',
    dollar: '💰',
    headphones: '🎧',
    megaphone: '📢',
    users: '👥',
    activity: '📊',
    lock: '🔒',
    'bar-chart': '📈',
    code: '💻',
    truck: '🚚',
    handshake: '🤝',
    database: '🗄️',
    grid: '🔲',
    settings: '⚙️',
    'shopping-bag': '🛍️',
  };
  return iconMap[icon] || '📋';
}
