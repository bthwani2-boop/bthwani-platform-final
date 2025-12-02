/**
 * تاب مصفوفة الصلاحيات - لوحة الحوكمة والمنصة
 */

import React from 'react';
import { useGovRoles } from '@/hooks/useGovPlatform';

interface GovRolesTabProps {
  locale: string;
  isRTL: boolean;
}

export function GovRolesTab({ locale, isRTL }: GovRolesTabProps) {
  const { roles, loading, error } = useGovRoles();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center justify-center">
            <div className="text-gray-500">{isRTL ? 'جاري تحميل الأدوار...' : 'Loading roles...'}</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8">
          <div className="text-red-600">{isRTL ? 'خطأ في تحميل الأدوار' : 'Error loading roles'}: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isRTL ? 'مصفوفة الصلاحيات وإدارة الأدوار' : 'RBAC Matrix & Roles Management'}
        </h1>
        <p className="text-gray-600">
          {isRTL ? 'إدارة الأدوار والصلاحيات ومصفوفة الوصول' : 'Manage roles, permissions, and access matrix'}
        </p>
      </div>

      {/* Roles List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">
            {isRTL ? 'الأدوار المتاحة' : 'Available Roles'}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الدور' : 'Role'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الوصف' : 'Description'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الصلاحيات' : 'Permissions'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'المستخدمون' : 'Users'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {roles.map((role) => (
                <tr key={role.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{role.name}</div>
                    <div className="text-sm text-gray-500">ID: {role.id}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{role.description}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {role.permissions.slice(0, 3).map((permission) => (
                        <span key={permission} className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded">
                          {permission}
                        </span>
                      ))}
                      {role.permissions.length > 3 && (
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                          +{role.permissions.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{role.assigned_users}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
