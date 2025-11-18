/**
 * Dashboard Hub Grid Page - Production Ready
 * 
 * صفحة قائمة اللوحات مع Hub Grid
 */

'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { Sidebar } from '@/components/dashboards';
import { useAuth } from '../../../hooks/useAuth';

export default function DashboardsListPage() {
  const params = useParams();
  const locale = (params?.locale as string) || 'ar';
  const { user } = useAuth();

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 hidden lg:block">
        <Sidebar
          userRoles={user?.roles || []}
          locale={locale}
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {locale === 'ar' ? 'لوحات التحكم' : 'Dashboards'}
            </h1>
            <p className="text-gray-600">
              {locale === 'ar'
                ? 'اختر لوحة من الشريط الجانبي للبدء'
                : 'Select a dashboard from the sidebar to get started'}
            </p>
          </div>

          {/* Mobile Sidebar Toggle */}
          <div className="lg:hidden mb-6">
            <button
              onClick={() => {
                // Toggle mobile sidebar
                const sidebar = document.getElementById('mobile-sidebar');
                sidebar?.classList.toggle('hidden');
              }}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              {locale === 'ar' ? 'عرض اللوحات' : 'Show Dashboards'}
            </button>
          </div>

          {/* Welcome Card */}
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {locale === 'ar' ? 'مرحباً بك في لوحات التحكم' : 'Welcome to Dashboards'}
            </h2>
            <p className="text-gray-700 mb-4">
              {locale === 'ar'
                ? 'نظام موحد لإدارة جميع جوانب المنصة. اختر لوحة من الشريط الجانبي للوصول إلى الأدوات والإحصائيات.'
                : 'A unified system for managing all aspects of the platform. Select a dashboard from the sidebar to access tools and statistics.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium">
                {locale === 'ar' ? '15 لوحة موحدة' : '15 Unified Dashboards'}
              </span>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                {locale === 'ar' ? 'RBAC متكامل' : 'RBAC Integrated'}
              </span>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                {locale === 'ar' ? 'RTL مدعوم' : 'RTL Supported'}
              </span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {locale === 'ar' ? 'إجمالي اللوحات' : 'Total Dashboards'}
              </h3>
              <p className="text-3xl font-bold text-primary">15</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {locale === 'ar' ? 'لوحات مثبتة' : 'Pinned Dashboards'}
              </h3>
              <p className="text-3xl font-bold text-green-600">
                {typeof window !== 'undefined'
                  ? JSON.parse(localStorage.getItem('dashboard_pinned') || '[]').length
                  : 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {locale === 'ar' ? 'لوحات حديثة' : 'Recent Dashboards'}
              </h3>
              <p className="text-3xl font-bold text-blue-600">
                {typeof window !== 'undefined'
                  ? JSON.parse(localStorage.getItem('dashboard_recent') || '[]').length
                  : 0}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Sidebar */}
      <div
        id="mobile-sidebar"
        className="fixed inset-0 z-50 lg:hidden hidden"
      >
        <div className="absolute inset-0 bg-black/50" onClick={() => {
          document.getElementById('mobile-sidebar')?.classList.add('hidden');
        }} />
        <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl">
          <Sidebar
            userRoles={user?.roles || []}
            locale={locale}
          />
        </div>
      </div>
    </div>
  );
}

