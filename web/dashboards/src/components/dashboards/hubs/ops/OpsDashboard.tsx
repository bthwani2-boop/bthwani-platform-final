/**
 * لوحة العمليات - Operations Dashboard
 * إدارة الإرسال اللحظي والأسطول والمناطق وSLA
 */

'use client';

import React, { useState } from 'react';
import {
  useOpsStats,
  useDSHOrders,
  useAMNRides,
  useSLABreaches,
  useDisputes,
  useWebhookMessages,
  usePartnerOnboarding,
  useAuditLogs,
} from '@/hooks/useOps';

interface OpsDashboardProps {
  locale: string;
  activeTab: string;
}

export function OpsDashboard({ locale, activeTab }: OpsDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_OPS_LIVE':
        return <LiveOperationsTab locale={locale} isRTL={isRTL} />;
      case 'TAB_OPS_DSH':
        return <DeliveryTab locale={locale} isRTL={isRTL} />;
      case 'TAB_OPS_AMN':
        return <AMNTab locale={locale} isRTL={isRTL} />;
      case 'TAB_OPS_DISPATCH':
        return <DispatchTab locale={locale} isRTL={isRTL} />;
      case 'TAB_OPS_FLEET':
        return <FleetTab locale={locale} isRTL={isRTL} />;
      default:
        return <LiveOperationsTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// العمليات المباشرة
function LiveOperationsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { stats, loading: statsLoading } = useOpsStats();
  const { orders, loading: ordersLoading, assignOrder } = useDSHOrders();

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      pending: { label: isRTL ? 'في الانتظار' : 'Pending', color: 'gray' },
      assigned: { label: isRTL ? 'تم التعيين' : 'Assigned', color: 'blue' },
      picking_up: { label: isRTL ? 'جاري الاستلام' : 'Picking Up', color: 'yellow' },
      in_transit: { label: isRTL ? 'في الطريق' : 'In Transit', color: 'purple' },
      delivered: { label: isRTL ? 'تم التوصيل' : 'Delivered', color: 'green' },
    };
    const { label, color } = statusMap[status] || statusMap.pending;
    const colorClasses: Record<string, string> = {
      gray: 'bg-gray-100 text-gray-700',
      blue: 'bg-blue-100 text-blue-700',
      yellow: 'bg-yellow-100 text-yellow-700',
      purple: 'bg-purple-100 text-purple-700',
      green: 'bg-green-100 text-green-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses[color]}`}>
        {label}
      </span>
    );
  };

  if (statsLoading || ordersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const liveStats = [
    { 
      label: isRTL ? 'طلبات نشطة' : 'Active Orders', 
      value: stats?.activeOrders || 0, 
      icon: '📦', 
      color: 'blue' 
    },
    { 
      label: isRTL ? 'كباتن متصلين' : 'Online Captains', 
      value: stats?.onlineCaptains || 0, 
      icon: '🚗', 
      color: 'green' 
    },
    { 
      label: isRTL ? 'في الطريق' : 'In Transit', 
      value: stats?.inTransit || 0, 
      icon: '🛵', 
      color: 'yellow' 
    },
    { 
      label: isRTL ? 'مكتملة اليوم' : 'Completed Today', 
      value: stats?.completedToday || 0, 
      icon: '✅', 
      color: 'green' 
    },
  ];

  return (
    <div className="space-y-6">
      {/* Live Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {liveStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Live Map Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الخريطة المباشرة' : 'Live Map'}
        </h3>
        <div className="h-64 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <span className="text-4xl">🗺️</span>
            <p className="text-gray-500 mt-2">
              {isRTL ? 'خريطة تتبع الطلبات والكباتن' : 'Orders & Captains Tracking Map'}
            </p>
          </div>
        </div>
      </div>

      {/* Active Orders Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'الطلبات النشطة' : 'Active Orders'}
          </h3>
        </div>
        {orders.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {isRTL ? 'لا توجد طلبات نشطة' : 'No active orders'}
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'رقم الطلب' : 'Order ID'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'العميل' : 'Customer'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الكابتن' : 'Captain'}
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
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-sm">{order.id}</td>
                  <td className="px-6 py-4">{order.customer_name || '—'}</td>
                  <td className="px-6 py-4">{order.captain_name || '—'}</td>
                  <td className="px-6 py-4">{getStatusBadge(order.status)}</td>
                  <td className="px-6 py-4">
                    <button className="text-primary hover:text-primary/80 text-sm font-medium">
                      {isRTL ? 'تفاصيل' : 'Details'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// التوصيل DSH
function DeliveryTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { orders, loading, fetchOrders } = useDSHOrders();
  const { breaches, loading: breachesLoading } = useSLABreaches();
  const { disputes, loading: disputesLoading } = useDisputes();

  if (loading || breachesLoading || disputesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* DSH Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: isRTL ? 'طلبات اليوم' : 'Today Orders', value: orders.length, trend: '+12%' },
          { label: isRTL ? 'متوسط وقت التوصيل' : 'Avg Delivery Time', value: '28 دقيقة', trend: '-5%' },
          { label: isRTL ? 'معدل النجاح' : 'Success Rate', value: '98.5%', trend: '+1%' },
          { label: isRTL ? 'النزاعات' : 'Disputes', value: disputes.length, trend: '-2' },
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className={`text-sm ${stat.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
              {stat.trend}
            </p>
          </div>
        ))}
      </div>

      {/* SLA Breaches */}
      {breaches.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {isRTL ? 'انتهاكات SLA' : 'SLA Breaches'}
          </h3>
          <div className="space-y-2">
            {breaches.slice(0, 5).map((breach) => (
              <div key={breach.id} className="p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-sm">{breach.order_id}</span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    breach.severity === 'critical' ? 'bg-red-600 text-white' :
                    breach.severity === 'high' ? 'bg-red-500 text-white' :
                    breach.severity === 'medium' ? 'bg-yellow-500 text-white' :
                    'bg-gray-500 text-white'
                  }`}>
                    {breach.severity}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{breach.breach_type}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders by Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'الطلبات حسب الحالة' : 'Orders by Status'}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { status: isRTL ? 'جديدة' : 'New', count: orders.filter(o => o.status === 'pending').length, color: 'bg-blue-500' },
            { status: isRTL ? 'قيد التحضير' : 'Preparing', count: orders.filter(o => o.status === 'assigned').length, color: 'bg-yellow-500' },
            { status: isRTL ? 'جاهزة للاستلام' : 'Ready', count: orders.filter(o => o.status === 'picking_up').length, color: 'bg-purple-500' },
            { status: isRTL ? 'في الطريق' : 'In Transit', count: orders.filter(o => o.status === 'in_transit').length, color: 'bg-orange-500' },
            { status: isRTL ? 'مكتملة' : 'Completed', count: orders.filter(o => o.status === 'delivered').length, color: 'bg-green-500' },
          ].map((item, index) => (
            <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className={`w-3 h-3 ${item.color} rounded-full mx-auto mb-2`}></div>
              <p className="text-2xl font-bold">{item.count}</p>
              <p className="text-sm text-gray-500">{item.status}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// رحلات أماني AMN
function AMNTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { rides, loading } = useAMNRides();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* AMN Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: isRTL ? 'رحلات نشطة' : 'Active Trips', value: rides.filter(r => r.status === 'in_progress').length, icon: '🚗' },
          { label: isRTL ? 'كباتن متصلين' : 'Online Captains', value: 67, icon: '👨‍✈️' },
          { label: isRTL ? 'متوسط وقت الانتظار' : 'Avg Wait Time', value: '4 دقائق', icon: '⏱️' },
          { label: isRTL ? 'حوادث SOS' : 'SOS Events', value: 0, icon: '🆘' },
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Active Trips */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'الرحلات النشطة' : 'Active Trips'}
          </h3>
          <button className="text-primary hover:text-primary/80 text-sm font-medium">
            {isRTL ? 'عرض الكل' : 'View All'}
          </button>
        </div>
        {rides.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {isRTL ? 'لا توجد رحلات نشطة' : 'No active trips'}
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'رقم الرحلة' : 'Trip ID'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الراكب' : 'Passenger'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الكابتن' : 'Captain'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الحالة' : 'Status'}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  {isRTL ? 'الأجرة' : 'Fare'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rides.map((trip) => (
                <tr key={trip.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-sm">{trip.id}</td>
                  <td className="px-6 py-4">{trip.passenger_name || '—'}</td>
                  <td className="px-6 py-4">{trip.captain_name || '—'}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        trip.status === 'in_progress'
                          ? 'bg-blue-100 text-blue-700'
                          : trip.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {trip.status === 'in_progress'
                        ? (isRTL ? 'جارية' : 'In Progress')
                        : trip.status === 'completed'
                          ? (isRTL ? 'مكتملة' : 'Completed')
                          : (isRTL ? 'في الانتظار' : 'Waiting')}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium">
                    {trip.fare ? `${trip.fare.currency} ${trip.fare.amount}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// الإرسال
function DispatchTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { orders, assignOrder } = useDSHOrders();

  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'assigned');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Assignments */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {isRTL ? 'طلبات بانتظار التعيين' : 'Pending Assignments'}
          </h3>
          <div className="space-y-3">
            {pendingOrders.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                {isRTL ? 'لا توجد طلبات معلقة' : 'No pending orders'}
              </div>
            ) : (
              pendingOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-lg border-2 border-gray-200 bg-gray-50"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-sm">{order.id}</span>
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                      DSH
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{order.customer_name || '—'}</p>
                  <button
                    onClick={() => {
                      // TODO: Show captain selection modal
                      console.log('Assign order:', order.id);
                    }}
                    className="w-full py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
                  >
                    {isRTL ? 'تعيين كابتن' : 'Assign Captain'}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Available Captains - Placeholder */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {isRTL ? 'الكباتن المتاحين' : 'Available Captains'}
          </h3>
          <div className="text-center text-gray-500 py-8">
            {isRTL ? 'قريباً: قائمة الكباتن المتاحين' : 'Coming soon: Available captains list'}
          </div>
        </div>
      </div>
    </div>
  );
}

// الأسطول
function FleetTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      {/* Fleet Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: isRTL ? 'إجمالي الكباتن' : 'Total Captains', value: 234, color: 'blue' },
          { label: isRTL ? 'متصلين الآن' : 'Online Now', value: 89, color: 'green' },
          { label: isRTL ? 'في مهمة' : 'On Task', value: 67, color: 'yellow' },
          { label: isRTL ? 'غير متصلين' : 'Offline', value: 78, color: 'gray' },
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            <div className={`w-full h-1 mt-3 rounded-full bg-${stat.color}-200`}>
              <div className={`h-1 rounded-full bg-${stat.color}-500`} style={{ width: '60%' }}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Fleet Distribution */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {isRTL ? 'توزيع الأسطول' : 'Fleet Distribution'}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { region: isRTL ? 'رام الله' : 'Ramallah', count: 45, percentage: 30 },
            { region: isRTL ? 'نابلس' : 'Nablus', count: 38, percentage: 25 },
            { region: isRTL ? 'الخليل' : 'Hebron', count: 32, percentage: 21 },
            { region: isRTL ? 'أخرى' : 'Others', count: 36, percentage: 24 },
          ].map((region, index) => (
            <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">{region.count}</p>
              <p className="text-sm text-gray-500">{region.region}</p>
              <p className="text-xs text-primary mt-1">{region.percentage}%</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default OpsDashboard;

