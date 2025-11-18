/**
 * مثال عملي لاستخدام Dashboard Hub Grid
 * 
 * هذا الملف يوضح كيفية استخدام النظام بشكل كامل
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Shell } from '../index';
import { checkDashboardAccess } from '../utils/rbac';

// مثال: الحصول على بيانات المستخدم من API أو Context
interface User {
  id: string;
  roles: string[];
  locale: string;
}

export default function DashboardExample() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentHubId, setCurrentHubId] = useState<string | undefined>();

  // محاكاة جلب بيانات المستخدم
  useEffect(() => {
    const fetchUser = async () => {
      // في التطبيق الحقيقي، استخدم API أو Context
      // const userData = await fetch('/api/user').then(r => r.json());
      
      // مثال بيانات
      const mockUser: User = {
        id: 'user-123',
        roles: ['admin', 'ops'],
        locale: 'ar',
      };

      setUser(mockUser);
      setLoading(false);
    };

    fetchUser();
  }, []);

  // استخراج hub ID من URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      const match = path.match(/\/dashboards\/([^/]+)/);
      if (match) {
        setCurrentHubId(match[1]);
      }
    }
  }, []);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Shell
      userRoles={user.roles}
      locale={user.locale}
      currentHubId={currentHubId}
    >
      <DashboardContent user={user} />
    </Shell>
  );
}

function DashboardContent({ user }: { user: User }) {
  const [selectedDashboard, setSelectedDashboard] = useState<string | null>(null);

  // مثال: فحص الوصول إلى لوحة معينة
  const checkAccessExample = () => {
    const dashboard = {
      hub_id: 'HUB_DASH_ADMIN',
      rbac_required: ['admin', 'platform_admin'],
    };

    const result = checkDashboardAccess(dashboard.rbac_required, user.roles);
    
    console.log('Access Check:', {
      hasAccess: result.hasAccess,
      warning: result.warning,
    });

    return result;
  };

  return (
    <div className="p-6" dir={user.locale === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">
          {user.locale === 'ar' ? 'لوحة التحكم الرئيسية' : 'Main Dashboard'}
        </h1>

        {/* معلومات المستخدم */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {user.locale === 'ar' ? 'معلومات المستخدم' : 'User Information'}
          </h2>
          <div className="space-y-2">
            <p>
              <strong>{user.locale === 'ar' ? 'الأدوار:' : 'Roles:'}</strong>{' '}
              {user.roles.join(', ')}
            </p>
            <p>
              <strong>{user.locale === 'ar' ? 'اللغة:' : 'Locale:'}</strong>{' '}
              {user.locale}
            </p>
          </div>
        </div>

        {/* مثال فحص الوصول */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {user.locale === 'ar' ? 'مثال فحص الوصول' : 'Access Check Example'}
          </h2>
          <button
            onClick={checkAccessExample}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            {user.locale === 'ar' ? 'فحص الوصول' : 'Check Access'}
          </button>
        </div>

        {/* محتوى اللوحة */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            {user.locale === 'ar' ? 'محتوى اللوحة' : 'Dashboard Content'}
          </h2>
          <p className="text-gray-600">
            {user.locale === 'ar'
              ? 'استخدم الشريط الجانبي للتنقل بين اللوحات المختلفة.'
              : 'Use the sidebar to navigate between different dashboards.'}
          </p>
        </div>
      </div>
    </div>
  );
}

