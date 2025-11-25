/**
 * لوحة إدارة الأسطول - Fleet Dashboard
 * إدارة الكباتن والتتبع والأداء والمناوبات
 */

'use client';

import React from 'react';
import { useCaptains, useUnassignedOrders, useShifts, useIncidents, useLiveLocations } from '@/hooks/useFleet';

interface FleetDashboardProps {
  locale: string;
  activeTab: string;
}

export function FleetDashboard({ locale, activeTab }: FleetDashboardProps) {
  const isRTL = locale === 'ar';
  const { captains, loading: captainsLoading } = useCaptains();
  const { locations, loading: locationsLoading } = useLiveLocations();

  if (captainsLoading || locationsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const onlineCount = captains.filter(c => c.status === 'online' || c.status === 'on_task').length;
  const onTaskCount = captains.filter(c => c.status === 'on_task').length;
  const avgRating = captains.length > 0 
    ? (captains.reduce((sum, c) => sum + (c.rating || 0), 0) / captains.length).toFixed(1)
    : '0.0';

  const fleetStats = [
    { label: isRTL ? 'إجمالي الكباتن' : 'Total Captains', value: captains.length, icon: '👨‍✈️' },
    { label: isRTL ? 'متصلين الآن' : 'Online Now', value: onlineCount, icon: '🟢' },
    { label: isRTL ? 'في مهمة' : 'On Task', value: onTaskCount, icon: '🚗' },
    { label: isRTL ? 'متوسط التقييم' : 'Avg Rating', value: avgRating, icon: '⭐' },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {fleetStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-sm text-gray-500">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Live Map Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'خريطة الكباتن المباشرة' : 'Live Captains Map'}
        </h3>
        <div className="h-64 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <span className="text-4xl">🗺️</span>
            <p className="text-gray-500 mt-2">
              {isRTL ? 'خريطة تتبع الكباتن في الوقت الفعلي' : 'Real-time captains tracking map'}
            </p>
          </div>
        </div>
      </div>

      {/* Captains Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'الكباتن' : 'Captains'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ كابتن جديد' : '+ New Captain'}
          </button>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الكابتن' : 'Captain'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'النوع' : 'Type'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'التقييم' : 'Rating'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الرحلات' : 'Trips'}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الأرباح' : 'Earnings'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {captains.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'لا يوجد كباتن' : 'No captains'}
                </td>
              </tr>
            ) : (
              captains.map((captain) => (
              <tr key={captain.id} className="hover:bg-gray-50 cursor-pointer">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="font-bold text-primary">{captain.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium">{captain.name}</p>
                      <p className="text-xs text-gray-500">{captain.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                    {captain.vehicle_type || 'DSH'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    captain.status === 'online' ? 'bg-green-100 text-green-700' :
                    captain.status === 'on_task' ? 'bg-yellow-100 text-yellow-700' :
                    captain.status === 'unavailable' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {captain.status === 'online' ? (isRTL ? 'متصل' : 'Online') :
                     captain.status === 'on_task' ? (isRTL ? 'في مهمة' : 'On Task') :
                     captain.status === 'unavailable' ? (isRTL ? 'غير متاح' : 'Unavailable') :
                     (isRTL ? 'غير متصل' : 'Offline')}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-500">⭐</span>
                    <span className="font-medium">{captain.rating?.toFixed(1) || '0.0'}</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-medium">{captain.total_trips?.toLocaleString() || '0'}</td>
                <td className="px-6 py-4 font-medium text-green-600">—</td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default FleetDashboard;

