/**
 * Dynamic Dashboard Page - Production Ready
 * 
 * صفحة Dashboard ديناميكية لجميع اللوحات الـ 15
 */

'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { DashboardPage } from '@/components/dashboards/pages';
import { useAuth } from '../../../../hooks/useAuth';

export default function HubDashboardPage() {
  const params = useParams();
  const hubId = params?.hubId as string;
  const locale = (params?.locale as string) || 'ar';
  const { user } = useAuth();

  if (!hubId) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">
          {locale === 'ar' ? 'معرف اللوحة غير موجود' : 'Dashboard ID not found'}
        </p>
      </div>
    );
  }

  return (
    <DashboardPage
      hubId={hubId}
      userRoles={user?.roles || []}
      locale={locale}
    />
  );
}

