/**
 * لوحة الإدارة - Admin Dashboard
 * حوكمة مركزية وإدارة القرارات وSSoT Registry
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useDashboards } from '@/hooks/useDashboards';
import { useRbacCheck } from '@/hooks/useRBAC';
import { useAuth } from '@/hooks/useAuth';
import {
  useAdminStats,
  useAdminActivities,
  useServices,
  useDashboardUsers,
  useConfig,
  useDecisions,
  useVARs,
} from '@/hooks/useAdmin';
import { useSSOTIndex } from '@/hooks/useSSOT';

interface AdminDashboardProps {
  locale: string;
  activeTab: string;
}

export function AdminDashboard({ locale, activeTab }: AdminDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_ADMIN_OVERVIEW':
        return <OverviewTab locale={locale} isRTL={isRTL} />;
      case 'TAB_ADMIN_SERVICES':
        return <ServicesTab locale={locale} isRTL={isRTL} />;
      case 'TAB_ADMIN_USERS':
        return <UsersTab locale={locale} isRTL={isRTL} />;
      case 'TAB_ADMIN_SECURITY':
        return <SecurityTab locale={locale} isRTL={isRTL} />;
      case 'TAB_ADMIN_SSOT':
        return <SSOTTab locale={locale} isRTL={isRTL} />;
      case 'TAB_ADMIN_DECISIONS':
        return <DecisionsTab locale={locale} isRTL={isRTL} />;
      case 'TAB_ADMIN_VARS':
        return <VARsTab locale={locale} isRTL={isRTL} />;
      default:
        return <OverviewTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// نظرة عامة
function OverviewTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { dashboards, loading: dashboardsLoading } = useDashboards();
  const { user } = useAuth();
  const { stats: adminStats, loading: statsLoading } = useAdminStats();
  const { services, loading: servicesLoading } = useServices();
  const { activities, loading: activitiesLoading } = useAdminActivities();

  const loading = dashboardsLoading || statsLoading || servicesLoading || activitiesLoading;

  const stats = [
    {
      label: isRTL ? 'إجمالي المستخدمين' : 'Total Users',
      value: adminStats ? adminStats.totalUsers.toLocaleString() : '0',
      change: '+12%',
      trend: 'up' as const,
      icon: '👥',
    },
    {
      label: isRTL ? 'الخدمات النشطة' : 'Active Services',
      value: adminStats ? `${adminStats.activeServices}/${adminStats.totalServices}` : '0/0',
      change: adminStats ? `${Math.round((adminStats.activeServices / adminStats.totalServices) * 100)}%` : '0%',
      trend: adminStats && adminStats.activeServices === adminStats.totalServices ? 'stable' as const : 'up' as const,
      icon: '🔧',
    },
    {
      label: isRTL ? 'الطلبات اليوم' : 'Orders Today',
      value: adminStats ? adminStats.ordersToday.toLocaleString() : '0',
      change: '+8%',
      trend: 'up' as const,
      icon: '📦',
    },
    {
      label: isRTL ? 'الإيرادات الشهرية' : 'Monthly Revenue',
      value: adminStats ? `₪${parseFloat(adminStats.monthlyRevenue.amount).toLocaleString()}` : '₪0',
      change: '+15%',
      trend: 'up' as const,
      icon: '💰',
    },
  ];

  const recentActivities = activities.slice(0, 4).map((activity) => ({
    action: activity.action,
    user: activity.user,
    time: new Date(activity.timestamp).toLocaleString(isRTL ? 'ar' : 'en'),
  }));

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">{stat.icon}</span>
              <span
                className={`text-sm font-medium px-2 py-1 rounded-full ${
                  stat.trend === 'up'
                    ? 'bg-green-100 text-green-700'
                    : stat.trend === 'down'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-700'
                }`}
              >
                {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Services Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {isRTL ? 'حالة الخدمات' : 'Services Status'}
          </h3>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="space-y-3">
              {['DSH', 'KNZ', 'AMN', 'KWD', 'SND', 'MRF', 'ESF', 'ARB', 'WLT'].map((service) => {
                const isServiceInDashboards = dashboards?.some((d) => d.services?.includes(service));
                return (
                  <div key={service} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          isServiceInDashboards ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      ></div>
                      <span className="font-medium">{service}</span>
                    </div>
                    <span
                      className={`text-sm ${
                        isServiceInDashboards ? 'text-green-600' : 'text-gray-400'
                      }`}
                    >
                      {isServiceInDashboards
                        ? isRTL
                          ? 'متصل'
                          : 'Online'
                        : isRTL
                          ? 'غير متصل'
                          : 'Offline'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {isRTL ? 'النشاط الأخير' : 'Recent Activity'}
          </h3>
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-sm">📝</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                  <p className="text-xs text-gray-500">
                    {activity.user} • {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'إجراءات سريعة' : 'Quick Actions'}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: '👤', label: isRTL ? 'إضافة مستخدم' : 'Add User' },
            { icon: '⚙️', label: isRTL ? 'إعدادات النظام' : 'System Settings' },
            { icon: '📊', label: isRTL ? 'عرض التقارير' : 'View Reports' },
            { icon: '🔐', label: isRTL ? 'إدارة الصلاحيات' : 'Manage Permissions' },
          ].map((action, index) => (
            <button
              key={index}
              className="flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-200 hover:border-primary hover:bg-primary/5 transition-colors"
            >
              <span className="text-2xl">{action.icon}</span>
              <span className="text-sm font-medium text-gray-700">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// إدارة الخدمات
function ServicesTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { services, loading } = useServices();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الخدمة' : 'Service'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الحالة' : 'Status'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الطلبات/ساعة' : 'Requests/Hour'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الإجراءات' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {services.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'لا توجد خدمات' : 'No services'}
                </td>
              </tr>
            ) : (
              services.map((service) => (
                <tr key={service.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <span className="font-bold text-primary">{service.code}</span>
                      </div>
                      <span className="font-medium">{service.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      service.status === 'active' ? 'bg-green-100 text-green-700' :
                      service.status === 'maintenance' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {service.status === 'active' ? (isRTL ? 'نشط' : 'Active') :
                       service.status === 'maintenance' ? (isRTL ? 'صيانة' : 'Maintenance') :
                       (isRTL ? 'غير نشط' : 'Inactive')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {service.health === 'healthy' ? '✅' : service.health === 'degraded' ? '⚠️' : '❌'}
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-primary hover:text-primary/80 text-sm font-medium">
                      {isRTL ? 'إدارة' : 'Manage'}
                    </button>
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

// إدارة المستخدمين
function UsersTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const [searchQuery, setSearchQuery] = useState('');
  const { users, loading, fetchUsers } = useDashboardUsers();

  useEffect(() => {
    fetchUsers({ search: searchQuery || undefined });
  }, [searchQuery, fetchUsers]);

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder={isRTL ? 'بحث عن مستخدم...' : 'Search users...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        </div>
        <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
          {isRTL ? '+ إضافة مستخدم' : '+ Add User'}
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'المستخدم' : 'User'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الدور' : 'Role'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الحالة' : 'Status'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الإجراءات' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'جاري التحميل...' : 'Loading...'}
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'لا توجد مستخدمين' : 'No users'}
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="font-bold text-primary">{(user.name || user.email).charAt(0).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-medium">{user.name || user.email}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map((role) => (
                        <span key={role} className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                          {role}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        user.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : user.status === 'suspended'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {user.status === 'active' ? (isRTL ? 'نشط' : 'Active') : 
                       user.status === 'suspended' ? (isRTL ? 'معلق' : 'Suspended') :
                       (isRTL ? 'غير نشط' : 'Inactive')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button className="text-primary hover:text-primary/80 text-sm">
                        {isRTL ? 'تعديل' : 'Edit'}
                      </button>
                      <button className="text-red-600 hover:text-red-800 text-sm">
                        {isRTL ? 'حذف' : 'Delete'}
                      </button>
                    </div>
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

// الأمان
function SecurityTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      {/* Security Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">🔐</span>
            <h3 className="font-bold">{isRTL ? 'محاولات تسجيل الدخول' : 'Login Attempts'}</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">1,234</p>
          <p className="text-sm text-gray-500">{isRTL ? 'آخر 24 ساعة' : 'Last 24 hours'}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">⚠️</span>
            <h3 className="font-bold">{isRTL ? 'محاولات فاشلة' : 'Failed Attempts'}</h3>
          </div>
          <p className="text-3xl font-bold text-red-600">23</p>
          <p className="text-sm text-gray-500">{isRTL ? 'آخر 24 ساعة' : 'Last 24 hours'}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">✅</span>
            <h3 className="font-bold">{isRTL ? 'مستخدمو MFA' : 'MFA Users'}</h3>
          </div>
          <p className="text-3xl font-bold text-green-600">89%</p>
          <p className="text-sm text-gray-500">{isRTL ? 'من إجمالي المستخدمين' : 'Of total users'}</p>
        </div>
      </div>

      {/* Security Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'إعدادات الأمان' : 'Security Settings'}
        </h3>
        <div className="space-y-4">
          {[
            { label: isRTL ? 'MFA إلزامي للمسؤولين' : 'Mandatory MFA for Admins', enabled: true },
            { label: isRTL ? 'تسجيل الدخول الموحد (SSO)' : 'Single Sign-On (SSO)', enabled: false },
            { label: isRTL ? 'قفل الحساب بعد 5 محاولات' : 'Account Lockout after 5 attempts', enabled: true },
            { label: isRTL ? 'تسجيل جميع الأنشطة' : 'Log All Activities', enabled: true },
          ].map((setting, index) => (
            <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
              <span className="font-medium">{setting.label}</span>
              <button
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  setting.enabled ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    setting.enabled ? 'right-1' : 'left-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// SSoT Registry
function SSOTTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { index, loading } = useSSOTIndex();

  const registryItems = index?.artifacts || [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'SSoT Registry' : 'SSoT Registry'}
        </h3>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
          </div>
        ) : registryItems.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            {isRTL ? 'لا توجد عناصر في السجل' : 'No registry items'}
          </div>
        ) : (
          <div className="space-y-4">
            {registryItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📄</span>
                  <div>
                    <p className="font-medium">{item.path}</p>
                    <p className="text-sm text-gray-500">{item.type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">{new Date(item.last_updated).toLocaleDateString()}</span>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                    {isRTL ? 'صالح' : 'Valid'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// القرارات وADR
function DecisionsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { decisions, loading, createDecision } = useDecisions();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">
          {isRTL ? 'سجل القرارات المعمارية (ADR)' : 'Architecture Decision Records (ADR)'}
        </h3>
        <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
          {isRTL ? '+ قرار جديد' : '+ New Decision'}
        </button>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'العنوان' : 'Title'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الحالة' : 'Status'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'التاريخ' : 'Date'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'جاري التحميل...' : 'Loading...'}
                </td>
              </tr>
            ) : decisions.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'لا توجد قرارات' : 'No decisions'}
                </td>
              </tr>
            ) : (
              decisions.map((decision) => (
                <tr key={decision.id} className="hover:bg-gray-50 cursor-pointer">
                  <td className="px-6 py-4 font-mono text-sm">{decision.id}</td>
                  <td className="px-6 py-4 font-medium">{decision.title}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        decision.status === 'accepted'
                          ? 'bg-green-100 text-green-700'
                          : decision.status === 'proposed'
                            ? 'bg-yellow-100 text-yellow-700'
                            : decision.status === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {decision.status === 'accepted' ? (isRTL ? 'موافق' : 'Accepted') :
                       decision.status === 'proposed' ? (isRTL ? 'مقترح' : 'Proposed') :
                       decision.status === 'rejected' ? (isRTL ? 'مرفوض' : 'Rejected') :
                       (isRTL ? 'ملغي' : 'Superseded')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{new Date(decision.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// VAR Catalog
function VARsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { vars, loading, fetchVARs } = useVARs();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'كتالوج المتغيرات (VAR)' : 'Variables Catalog (VAR)'}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'المفتاح' : 'Key'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'القيمة' : 'Value'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الوحدة' : 'Unit'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'النطاق' : 'Scope'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الإجراءات' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    {isRTL ? 'جاري التحميل...' : 'Loading...'}
                  </td>
                </tr>
              ) : vars.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد متغيرات' : 'No variables'}
                  </td>
                </tr>
              ) : (
                vars.map((variable) => (
                  <tr key={variable.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-sm">{variable.key}</td>
                    <td className="px-4 py-3 font-medium">{variable.encrypted ? '***' : variable.value}</td>
                    <td className="px-4 py-3 text-gray-500">{variable.category}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                        {variable.environment || 'global'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-primary hover:text-primary/80 text-sm">
                        {isRTL ? 'تعديل' : 'Edit'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

