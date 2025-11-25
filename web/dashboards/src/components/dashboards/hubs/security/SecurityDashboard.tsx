/**
 * لوحة الأمن - Security Dashboard
 * RBAC/ABAC وMFA ومفاتيح وأسرار وحماية البيانات
 */

'use client';

import React from 'react';
import {
  useSecurityStats,
  useSecurityEvents,
  useRBACRoles,
  useDataProtection,
  useSecurityAuditLogs,
  useComplianceChecks,
} from '@/hooks/useSecurity';

interface SecurityDashboardProps {
  locale: string;
  activeTab: string;
}

export function SecurityDashboard({ locale, activeTab }: SecurityDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_SEC_IDENTITY':
        return <IdentitySecurityTab locale={locale} isRTL={isRTL} />;
      case 'TAB_SEC_DATA':
        return <DataProtectionTab locale={locale} isRTL={isRTL} />;
      case 'TAB_SEC_AUDIT':
        return <SecurityAuditTab locale={locale} isRTL={isRTL} />;
      case 'TAB_SEC_COMPLIANCE':
        return <ComplianceTab locale={locale} isRTL={isRTL} />;
      default:
        return <IdentitySecurityTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// Tab: أمان الهوية - Identity Security
function IdentitySecurityTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { stats, loading: statsLoading } = useSecurityStats();
  const { roles, loading: rolesLoading } = useRBACRoles();
  const { events, loading: eventsLoading } = useSecurityEvents();

  if (statsLoading || rolesLoading || eventsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const securityStats = [
    { 
      label: isRTL ? 'محاولات تسجيل دخول' : 'Login Attempts', 
      value: stats?.login_attempts.toLocaleString() || '0', 
      icon: '🔐', 
      status: 'normal' 
    },
    { 
      label: isRTL ? 'محاولات فاشلة' : 'Failed Attempts', 
      value: stats?.failed_attempts.toLocaleString() || '0', 
      icon: '⚠️', 
      status: 'warning' 
    },
    { 
      label: isRTL ? 'مستخدمو MFA' : 'MFA Users', 
      value: stats ? `${stats.mfa_users_percentage}%` : '0%', 
      icon: '🛡️', 
      status: 'good' 
    },
    { 
      label: isRTL ? 'الأدوار النشطة' : 'Active Roles', 
      value: roles?.length || 0, 
      icon: '👥', 
      status: 'normal' 
    },
  ];

  return (
    <div className="space-y-6">
      {/* Security Score */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium mb-2">{isRTL ? 'درجة الأمان' : 'Security Score'}</h2>
            <p className="text-5xl font-bold">92/100</p>
            <p className="text-sm opacity-90 mt-2">{isRTL ? 'ممتاز - النظام آمن' : 'Excellent - System Secure'}</p>
          </div>
          <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
            <span className="text-5xl">🛡️</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {securityStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <div className={`w-2 h-2 rounded-full ${
                stat.status === 'good' ? 'bg-green-500' :
                stat.status === 'warning' ? 'bg-yellow-500' :
                'bg-gray-400'
              }`}></div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* RBAC Roles */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'أدوار RBAC' : 'RBAC Roles'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ دور جديد' : '+ New Role'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الاسم' : 'Name'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الوصف' : 'Description'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'عدد الصلاحيات' : 'Permissions'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'عدد المستخدمين' : 'Users'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {roles.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد أدوار' : 'No roles'}
                  </td>
                </tr>
              ) : (
                roles.map((role) => (
                  <tr key={role.id} className="hover:bg-gray-50 cursor-pointer">
                    <td className="px-4 py-3 font-medium">{role.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{role.description || '—'}</td>
                    <td className="px-4 py-3 text-sm">{role.permissions.length}</td>
                    <td className="px-4 py-3 font-medium">{role.user_count}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Security Events */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'أحداث الأمان الأخيرة' : 'Recent Security Events'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'النوع' : 'Type'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المستخدم' : 'User'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">IP</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الوقت' : 'Time'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {events.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد أحداث أمان' : 'No security events'}
                  </td>
                </tr>
              ) : (
                events.slice(0, 10).map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">
                        {event.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">{event.user || '—'}</td>
                    <td className="px-4 py-3 font-mono text-sm">{event.ip || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(event.timestamp).toLocaleString(isRTL ? 'ar' : 'en')}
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

// Tab: حماية البيانات - Data Protection
function DataProtectionTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { policies, loading } = useDataProtection();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const getPolicyTypeBadge = (type: string) => {
    const typeMap: Record<string, { label: string; color: string }> = {
      encryption: { label: isRTL ? 'تشفير' : 'Encryption', color: 'blue' },
      masking: { label: isRTL ? 'إخفاء' : 'Masking', color: 'purple' },
      retention: { label: isRTL ? 'الاحتفاظ' : 'Retention', color: 'orange' },
      access_control: { label: isRTL ? 'التحكم بالوصول' : 'Access Control', color: 'green' },
    };
    const { label, color } = typeMap[type] || typeMap.encryption;
    const colorClasses: Record<string, string> = {
      blue: 'bg-blue-100 text-blue-700',
      purple: 'bg-purple-100 text-purple-700',
      orange: 'bg-orange-100 text-orange-700',
      green: 'bg-green-100 text-green-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses[color]}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {isRTL ? 'سياسات حماية البيانات' : 'Data Protection Policies'}
          </h2>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            {isRTL ? '+ سياسة جديدة' : '+ New Policy'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map((policy) => (
            <div key={policy.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium">{policy.name}</h3>
                {getPolicyTypeBadge(policy.type)}
              </div>
              <p className="text-sm text-gray-600 mb-3">{policy.description || '—'}</p>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  policy.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {policy.status === 'active' ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'غير نشط' : 'Inactive')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Tab: التدقيق الأمني - Security Audit
function SecurityAuditTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { logs, loading } = useSecurityAuditLogs();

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
          <h2 className="text-xl font-bold text-gray-900">
            {isRTL ? 'سجلات التدقيق الأمني' : 'Security Audit Logs'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الإجراء' : 'Action'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المستخدم' : 'Actor'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'نوع المورد' : 'Resource Type'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">IP</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الوقت' : 'Timestamp'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد سجلات' : 'No logs'}
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{log.action}</td>
                    <td className="px-4 py-3">{log.actor}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{log.resource_type}</td>
                    <td className="px-4 py-3 font-mono text-sm">{log.ip_address || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(log.timestamp).toLocaleString(isRTL ? 'ar' : 'en')}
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

// Tab: الامتثال - Compliance
function ComplianceTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { checks, loading } = useComplianceChecks();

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
          <h2 className="text-xl font-bold text-gray-900">
            {isRTL ? 'فحوصات الامتثال' : 'Compliance Checks'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المعيار' : 'Standard'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المتطلب' : 'Requirement'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'آخر فحص' : 'Last Check'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الفحص القادم' : 'Next Check'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {checks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    {isRTL ? 'لا توجد فحوصات' : 'No checks'}
                  </td>
                </tr>
              ) : (
                checks.map((check) => (
                  <tr key={check.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{check.standard}</td>
                    <td className="px-4 py-3">{check.requirement}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        check.status === 'compliant' ? 'bg-green-100 text-green-700' :
                        check.status === 'non_compliant' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {check.status === 'compliant' ? (isRTL ? 'متوافق' : 'Compliant') :
                         check.status === 'non_compliant' ? (isRTL ? 'غير متوافق' : 'Non-Compliant') :
                         (isRTL ? 'قيد المراجعة' : 'Pending')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(check.last_check).toLocaleDateString(isRTL ? 'ar' : 'en')}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {check.next_check ? new Date(check.next_check).toLocaleDateString(isRTL ? 'ar' : 'en') : '—'}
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

export default SecurityDashboard;
