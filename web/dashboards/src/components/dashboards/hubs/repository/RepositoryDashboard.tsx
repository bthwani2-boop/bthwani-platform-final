/**
 * مستودع اللوحات - Dashboards Repository
 * مخزن للوحات التحكم التي يمكن إضافتها لاحقاً
 */

'use client';

import React, { useState } from 'react';
import { useRepositoryDashboards } from '@/hooks/useRepository';

interface RepositoryDashboardProps {
  locale: string;
  activeTab: string;
}

export function RepositoryDashboard({ locale, activeTab }: RepositoryDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_REPO_AVAILABLE':
        return <AvailableDashboardsTab locale={locale} isRTL={isRTL} />;
      case 'TAB_REPO_PENDING':
        return <PendingDashboardsTab locale={locale} isRTL={isRTL} />;
      case 'TAB_REPO_ARCHIVED':
        return <ArchivedDashboardsTab locale={locale} isRTL={isRTL} />;
      default:
        return <AvailableDashboardsTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// اللوحات المتاحة
function AvailableDashboardsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { dashboards, loading } = useRepositoryDashboards('ready');
  
  const availableDashboards = dashboards.length > 0 ? dashboards : [
    {
      id: 'REPO-001',
      name_ar: 'لوحة التحليلات المتقدمة',
      name_en: 'Advanced Analytics Dashboard',
      description_ar: 'لوحة لتحليلات متقدمة مع ML وAI',
      description_en: 'Dashboard for advanced analytics with ML and AI',
      status: 'ready',
      icon: '📊',
    },
    {
      id: 'REPO-002',
      name_ar: 'لوحة إدارة المحتوى',
      name_en: 'Content Management Dashboard',
      description_ar: 'إدارة المحتوى والمدونات والمقالات',
      description_en: 'Content, blogs, and articles management',
      status: 'ready',
      icon: '📝',
    },
    {
      id: 'REPO-003',
      name_ar: 'لوحة الإشعارات',
      name_en: 'Notifications Dashboard',
      description_ar: 'إدارة جميع الإشعارات والتنبيهات',
      description_en: 'Manage all notifications and alerts',
      status: 'ready',
      icon: '🔔',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          {isRTL ? 'اللوحات المتاحة' : 'Available Dashboards'}
        </h2>
        <p className="text-blue-100">
          {isRTL
            ? 'لوحات جاهزة للإضافة إلى النظام'
            : 'Dashboards ready to be added to the system'}
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableDashboards.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-8">
              {isRTL ? 'لا توجد لوحات متاحة' : 'No available dashboards'}
            </div>
          ) : (
            availableDashboards.map((dashboard) => (
              <div
                key={dashboard.id}
                className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{dashboard.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {isRTL ? dashboard.name_ar : dashboard.name_en}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      {isRTL ? dashboard.description_ar : dashboard.description_en}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                        {isRTL ? 'جاهز' : 'Ready'}
                      </span>
                      <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                        {isRTL ? 'إضافة' : 'Add'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// قيد التطوير
function PendingDashboardsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const pendingDashboards = [
    {
      id: 'REPO-004',
      name_ar: 'لوحة الذكاء الاصطناعي',
      name_en: 'AI Dashboard',
      description_ar: 'لوحة لإدارة نماذج AI والتدريب',
      description_en: 'Dashboard for managing AI models and training',
      progress: 65,
      icon: '🤖',
    },
    {
      id: 'REPO-005',
      name_ar: 'لوحة إدارة الأصول',
      name_en: 'Assets Management Dashboard',
      description_ar: 'إدارة الأصول الرقمية والملفات',
      description_en: 'Digital assets and files management',
      progress: 40,
      icon: '💼',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-yellow-500 to-orange-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          {isRTL ? 'قيد التطوير' : 'In Development'}
        </h2>
        <p className="text-yellow-100">
          {isRTL ? 'لوحات قيد التطوير حالياً' : 'Dashboards currently in development'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pendingDashboards.map((dashboard) => (
          <div
            key={dashboard.id}
            className="bg-white rounded-xl shadow-md border border-gray-200 p-6"
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="text-4xl">{dashboard.icon}</div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {isRTL ? dashboard.name_ar : dashboard.name_en}
                </h3>
                <p className="text-sm text-gray-600">
                  {isRTL ? dashboard.description_ar : dashboard.description_en}
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{isRTL ? 'التقدم' : 'Progress'}</span>
                <span className="font-medium text-gray-900">{dashboard.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-yellow-500 h-2 rounded-full transition-all"
                  style={{ width: `${dashboard.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// المؤرشة
function ArchivedDashboardsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const archivedDashboards = [
    {
      id: 'REPO-006',
      name_ar: 'لوحة الإصدار القديم',
      name_en: 'Legacy Dashboard',
      description_ar: 'لوحة قديمة تم استبدالها',
      description_en: 'Old dashboard that has been replaced',
      archivedDate: '2024-12-01',
      icon: '📦',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-gray-500 to-gray-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          {isRTL ? 'المؤرشة' : 'Archived'}
        </h2>
        <p className="text-gray-100">
          {isRTL ? 'لوحات مؤرشة وغير نشطة' : 'Archived and inactive dashboards'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {archivedDashboards.map((dashboard) => (
          <div
            key={dashboard.id}
            className="bg-white rounded-xl shadow-md border border-gray-200 p-6 opacity-75"
          >
            <div className="flex items-start gap-4">
              <div className="text-4xl">{dashboard.icon}</div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {isRTL ? dashboard.name_ar : dashboard.name_en}
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  {isRTL ? dashboard.description_ar : dashboard.description_en}
                </p>
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                    {isRTL ? 'مؤرشف' : 'Archived'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {isRTL ? `منذ ${dashboard.archivedDate}` : `Since ${dashboard.archivedDate}`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RepositoryDashboard;

