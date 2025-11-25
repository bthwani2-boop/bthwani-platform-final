/**
 * لوحة الموارد البشرية - HR Dashboard
 * إدارة الموظفين والحضور والرواتب والأداء
 */

'use client';

import React from 'react';
import {
  useHRStats,
  useEmployees,
  useContracts,
  useHolidays,
  usePayrollRuns,
  useTimesheets,
  useLeaveRequests,
  useIncentivePrograms,
} from '@/hooks/useHR';

interface HRDashboardProps {
  locale: string;
  activeTab: string;
}

export function HRDashboard({ locale, activeTab }: HRDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_HR_DIRECTORY':
        return <DirectoryTab locale={locale} isRTL={isRTL} />;
      case 'TAB_HR_ATTENDANCE':
        return <AttendanceTab locale={locale} isRTL={isRTL} />;
      case 'TAB_HR_PAYROLL':
        return <PayrollTab locale={locale} isRTL={isRTL} />;
      case 'TAB_HR_PERFORMANCE':
        return <PerformanceTab locale={locale} isRTL={isRTL} />;
      default:
        return <DirectoryTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// Tab: الدليل والدرجات - Directory & Grades
function DirectoryTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { stats: hrStats, loading: statsLoading } = useHRStats();
  const { employees, loading: employeesLoading } = useEmployees();
  const { contracts, loading: contractsLoading } = useContracts();

  if (statsLoading || employeesLoading || contractsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const stats = [
    { 
      label: isRTL ? 'إجمالي الموظفين' : 'Total Employees', 
      value: hrStats?.totalEmployees || 0, 
      icon: '👥' 
    },
    { 
      label: isRTL ? 'حاضرون اليوم' : 'Present Today', 
      value: hrStats?.presentToday || 0, 
      icon: '✅' 
    },
    { 
      label: isRTL ? 'في إجازة' : 'On Leave', 
      value: hrStats?.onLeave || 0, 
      icon: '🏖️' 
    },
    { 
      label: isRTL ? 'العقود النشطة' : 'Active Contracts', 
      value: contracts?.length || 0, 
      icon: '📄' 
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-sm text-gray-500">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'دليل الموظفين' : 'Employees Directory'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ موظف جديد' : '+ New Employee'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المعرف' : 'ID'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاسم' : 'Name'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'القسم' : 'Department'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المنصب' : 'Position'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الدرجة' : 'Grade'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد موظفين' : 'No employees'}
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50 cursor-pointer">
                    <td className="px-4 py-3 font-mono text-sm">{emp.employee_id}</td>
                    <td className="px-4 py-3 font-medium">{emp.name}</td>
                    <td className="px-4 py-3">{emp.department || '—'}</td>
                    <td className="px-4 py-3">{emp.position || '—'}</td>
                    <td className="px-4 py-3">{emp.grade || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        emp.status === 'active' ? 'bg-green-100 text-green-700' : 
                        emp.status === 'on_leave' ? 'bg-yellow-100 text-yellow-700' :
                        emp.status === 'inactive' ? 'bg-gray-100 text-gray-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {emp.status === 'active' ? (isRTL ? 'نشط' : 'Active') : 
                         emp.status === 'on_leave' ? (isRTL ? 'في إجازة' : 'On Leave') :
                         emp.status === 'inactive' ? (isRTL ? 'غير نشط' : 'Inactive') :
                         (isRTL ? 'منتهي' : 'Terminated')}
                      </span>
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

// Tab: الحضور - Attendance
function AttendanceTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { timesheets, loading } = useTimesheets();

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
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'سجلات الحضور' : 'Attendance Records'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الموظف' : 'Employee'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الفترة' : 'Period'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'إجمالي الساعات' : 'Total Hours'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {timesheets.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد سجلات' : 'No records'}
                  </td>
                </tr>
              ) : (
                timesheets.map((ts) => (
                  <tr key={ts.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{ts.employee_name || ts.employee_id}</td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(ts.period_start).toLocaleDateString(isRTL ? 'ar' : 'en')} - {new Date(ts.period_end).toLocaleDateString(isRTL ? 'ar' : 'en')}
                    </td>
                    <td className="px-4 py-3 font-medium">{ts.total_hours}h</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        ts.status === 'approved' ? 'bg-green-100 text-green-700' :
                        ts.status === 'submitted' ? 'bg-yellow-100 text-yellow-700' :
                        ts.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {ts.status === 'approved' ? (isRTL ? 'معتمد' : 'Approved') :
                         ts.status === 'submitted' ? (isRTL ? 'مقدم' : 'Submitted') :
                         ts.status === 'rejected' ? (isRTL ? 'مرفوض' : 'Rejected') :
                         (isRTL ? 'مسودة' : 'Draft')}
                      </span>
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

// Tab: الرواتب والحوافز - Payroll & Incentives
function PayrollTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { payrollRuns, loading } = usePayrollRuns();
  const { incentivePrograms, loading: incentivesLoading } = useIncentivePrograms();

  if (loading || incentivesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Payroll Runs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'دورات الرواتب' : 'Payroll Runs'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ دورة جديدة' : '+ New Run'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المعرف' : 'ID'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الفترة' : 'Period'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'عدد الموظفين' : 'Employees'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المبلغ الإجمالي' : 'Total Amount'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payrollRuns.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد دورات' : 'No runs'}
                  </td>
                </tr>
              ) : (
                payrollRuns.map((run) => (
                  <tr key={run.id} className="hover:bg-gray-50 cursor-pointer">
                    <td className="px-4 py-3 font-mono text-sm">{run.run_id}</td>
                    <td className="px-4 py-3">{run.period}</td>
                    <td className="px-4 py-3">{run.employee_count}</td>
                    <td className="px-4 py-3 font-medium">
                      {run.total_amount.currency} {parseFloat(run.total_amount.amount).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        run.status === 'paid' ? 'bg-green-100 text-green-700' :
                        run.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                        run.status === 'locked' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {run.status === 'paid' ? (isRTL ? 'مدفوع' : 'Paid') :
                         run.status === 'approved' ? (isRTL ? 'معتمد' : 'Approved') :
                         run.status === 'locked' ? (isRTL ? 'مقفل' : 'Locked') :
                         (isRTL ? 'مسودة' : 'Draft')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incentive Programs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'برامج الحوافز' : 'Incentive Programs'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {incentivePrograms.map((program) => (
            <div key={program.id} className="border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium mb-2">{program.name}</h4>
              <p className="text-sm text-gray-600 mb-2">{program.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{isRTL ? 'النوع' : 'Type'}: {program.type}</span>
                <span>•</span>
                <span>{isRTL ? 'الحالة' : 'Status'}: {program.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Tab: الأداء والانضباط - Performance & Discipline
function PerformanceTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { employees, loading } = useEmployees();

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
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'تقييمات الأداء' : 'Performance Reviews'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الموظف' : 'Employee'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'التقييم' : 'Rating'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'آخر تقييم' : 'Last Review'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد بيانات' : 'No data'}
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{emp.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span key={star} className="text-yellow-400">★</span>
                        ))}
                        <span className="text-sm text-gray-600 ml-2">4.5</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date().toLocaleDateString(isRTL ? 'ar' : 'en')}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                        {isRTL ? 'ممتاز' : 'Excellent'}
                      </span>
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

export default HRDashboard;
