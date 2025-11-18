/**
 * مثال تكامل مع Next.js App Router
 * 
 * استخدم هذا الملف كـ layout.tsx في app/dashboards/
 */

'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Shell } from '../index';

// الحصول على بيانات المستخدم من Context أو API
// هذا مثال - استبدله بنظام المصادقة الخاص بك
function useAuth() {
  // في التطبيق الحقيقي، استخدم:
  // - Auth Context
  // - Zustand Store
  // - أو API call
  
  return {
    user: {
      id: 'user-123',
      roles: ['admin', 'ops'],
      locale: 'ar',
    },
    isLoading: false,
  };
}

export default function DashboardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  // استخراج hub ID من المسار
  const currentHubId = React.useMemo(() => {
    const match = pathname?.match(/\/dashboards\/([^/]+)/);
    return match ? match[1] : undefined;
  }, [pathname]);

  if (isLoading) {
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
      {children}
    </Shell>
  );
}

