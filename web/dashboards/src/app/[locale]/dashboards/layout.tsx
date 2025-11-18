/**
 * Dashboard Layout - Production Ready
 * 
 * Layout رئيسي لجميع صفحات Dashboards
 */

'use client';

import React, { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { Shell } from '@/components/dashboards';
import { useAuth } from '../../../hooks/useAuth';

export default function DashboardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  // استخراج hub ID من المسار
  const currentHubId = useMemo(() => {
    const match = pathname?.match(/\/dashboards\/([^/]+)/);
    return match ? match[1] : undefined;
  }, [pathname]);

  // استخراج locale من المسار
  const locale = useMemo(() => {
    const match = pathname?.match(/\/(ar|en)\//);
    return (match ? match[1] : 'ar') as 'ar' | 'en';
  }, [pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    // إعادة توجيه إلى تسجيل الدخول
    if (typeof window !== 'undefined') {
      window.location.href = `/${locale}/login?redirect=${encodeURIComponent(pathname || '')}`;
    }
    return null;
  }

  return (
    <Shell
      userRoles={user.roles || []}
      locale={locale}
      currentHubId={currentHubId}
    >
      {children}
    </Shell>
  );
}

