'use client';

import React, { useState, useEffect } from 'react';
import { DashboardShell } from '../../_shared/components/DashboardShell';
import { useTranslation } from 'react-i18next';

interface HROverview {
  totalEmployees: number;
  activeEmployees: number;
  onLeaveEmployees: number;
  pendingLeaveRequests: number;
  pendingPayrollRuns: number;
  attendanceToday: {
    present: number;
    absent: number;
    late: number;
  };
}

export default function HROverviewDashboard() {
  const { t, i18n } = useTranslation();
  const [overview, setOverview] = useState<HROverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Fetch from /api/hr/overview
    setOverview({
      totalEmployees: 0,
      activeEmployees: 0,
      onLeaveEmployees: 0,
      pendingLeaveRequests: 0,
      pendingPayrollRuns: 0,
      attendanceToday: {
        present: 0,
        absent: 0,
        late: 0,
      },
    });
    setLoading(false);
  }, []);

  return (
    <DashboardShell surface="admin" role="hr" screenId="hr.overview.dashboard">
      <div className="p-6" dir={i18n.dir()}>
        <h1 className="text-2xl font-bold mb-6">
          {t('hr.overview.title', 'لوحة التحكم - الموارد البشرية')}
        </h1>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Employees */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('hr.overview.totalEmployees', 'إجمالي الموظفين')}
              </h3>
              <p className="text-2xl font-bold text-blue-600">
                {overview?.totalEmployees}
              </p>
            </div>

            {/* Active Employees */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('hr.overview.activeEmployees', 'الموظفين النشطين')}
              </h3>
              <p className="text-2xl font-bold text-green-600">
                {overview?.activeEmployees}
              </p>
            </div>

            {/* On Leave */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('hr.overview.onLeave', 'في إجازة')}
              </h3>
              <p className="text-2xl font-bold text-yellow-600">
                {overview?.onLeaveEmployees}
              </p>
            </div>

            {/* Pending Leave Requests */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('hr.overview.pendingLeaves', 'طلبات إجازة معلقة')}
              </h3>
              <p className="text-2xl font-bold text-orange-600">
                {overview?.pendingLeaveRequests}
              </p>
            </div>

            {/* Attendance Today */}
            <div className="bg-white rounded-lg shadow p-6 col-span-2">
              <h3 className="text-sm font-medium text-gray-500 mb-4">
                {t('hr.overview.attendanceToday', 'الحضور اليوم')}
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500">
                    {t('hr.overview.present', 'حاضر')}
                  </p>
                  <p className="text-xl font-bold text-green-600">
                    {overview?.attendanceToday.present}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">
                    {t('hr.overview.absent', 'غائب')}
                  </p>
                  <p className="text-xl font-bold text-red-600">
                    {overview?.attendanceToday.absent}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">
                    {t('hr.overview.late', 'متأخر')}
                  </p>
                  <p className="text-xl font-bold text-yellow-600">
                    {overview?.attendanceToday.late}
                  </p>
                </div>
              </div>
            </div>

            {/* Pending Payroll Runs */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                {t('hr.overview.pendingPayroll', 'عمليات راتب معلقة')}
              </h3>
              <p className="text-2xl font-bold text-purple-600">
                {overview?.pendingPayrollRuns}
              </p>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">
            {t('hr.overview.quickActions', 'إجراءات سريعة')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/dash-hr/employees"
              className="bg-white rounded-lg shadow p-4 hover:shadow-md transition"
            >
              <h3 className="font-medium">{t('hr.overview.viewEmployees', 'دليل الموظفين')}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {t('hr.overview.viewEmployeesDesc', 'عرض جميع الموظفين')}
              </p>
            </a>
            <a
              href="/dash-hr/payroll"
              className="bg-white rounded-lg shadow p-4 hover:shadow-md transition"
            >
              <h3 className="font-medium">{t('hr.overview.viewPayroll', 'الرواتب')}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {t('hr.overview.viewPayrollDesc', 'عرض عمليات الرواتب')}
              </p>
            </a>
            <a
              href="/dash-hr/attendance"
              className="bg-white rounded-lg shadow p-4 hover:shadow-md transition"
            >
              <h3 className="font-medium">{t('hr.overview.viewAttendance', 'الحضور')}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {t('hr.overview.viewAttendanceDesc', 'عرض سجلات الحضور')}
              </p>
            </a>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

