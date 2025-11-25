/**
 * لوحة المالية - Finance Dashboard
 * Ledger موحّد وتسويات ودفعات بنكية
 */

'use client';

import React, { useState, useEffect } from 'react';
import {
  useFinanceStats,
  useLedgerAccounts,
  useChartOfAccounts,
  useJournalEntries,
  useLedgerEntries,
  useParties,
  useSettlements,
  usePayouts,
} from '@/hooks/useFinance';

interface FinanceDashboardProps {
  locale: string;
  activeTab: string;
}

export function FinanceDashboard({ locale, activeTab }: FinanceDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_FIN_OVERVIEW':
        return <OverviewTab locale={locale} isRTL={isRTL} />;
      case 'TAB_FIN_LEDGER':
        return <LedgerTab locale={locale} isRTL={isRTL} />;
      case 'TAB_FIN_SETTLEMENTS':
        return <SettlementsTab locale={locale} isRTL={isRTL} />;
      case 'TAB_FIN_WALLET':
        return <WalletTab locale={locale} isRTL={isRTL} />;
      case 'TAB_FIN_PRICING':
        return <PricingTab locale={locale} isRTL={isRTL} />;
      default:
        return <OverviewTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// نظرة عامة مالية
function OverviewTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { stats, loading } = useFinanceStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const financialStats = [
    { 
      label: isRTL ? 'إجمالي الإيرادات' : 'Total Revenue', 
      value: stats ? `₪${parseFloat(stats.totalRevenue.amount).toLocaleString()}` : '₪0', 
      change: '+15%', 
      icon: '💰' 
    },
    { 
      label: isRTL ? 'صافي الربح' : 'Net Profit', 
      value: stats ? `₪${parseFloat(stats.netProfit.amount).toLocaleString()}` : '₪0', 
      change: '+8%', 
      icon: '📈' 
    },
    { 
      label: isRTL ? 'رصيد المحافظ' : 'Wallet Balance', 
      value: stats ? `₪${parseFloat(stats.walletBalance.amount).toLocaleString()}` : '₪0', 
      change: '+12%', 
      icon: '👛' 
    },
    { 
      label: isRTL ? 'تسويات معلقة' : 'Pending Settlements', 
      value: stats ? `₪${parseFloat(stats.pendingSettlements.amount).toLocaleString()}` : '₪0', 
      change: '-5%', 
      icon: '⏳' 
    },
  ];

  const revenueByService = stats?.revenueByService || [
    { service: 'DSH', revenue: 456789, percentage: 37 },
    { service: 'KNZ', revenue: 234567, percentage: 19 },
    { service: 'AMN', revenue: 345678, percentage: 28 },
    { service: 'WLT', revenue: 123456, percentage: 10 },
    { service: isRTL ? 'أخرى' : 'Others', revenue: 74077, percentage: 6 },
  ];

  return (
    <div className="space-y-6">
      {/* Financial Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {financialStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">{stat.icon}</span>
              <span
                className={`text-sm font-medium px-2 py-1 rounded-full ${
                  stat.change.startsWith('+')
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Revenue by Service */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {isRTL ? 'الإيرادات حسب الخدمة' : 'Revenue by Service'}
          </h3>
          <div className="space-y-4">
            {revenueByService.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between mb-1">
                  <span className="font-medium">{item.service}</span>
                  <span className="text-gray-500">₪{item.revenue.toLocaleString()}</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-2 bg-primary rounded-full"
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {isRTL ? 'أحدث المعاملات' : 'Recent Transactions'}
          </h3>
          <div className="space-y-4">
            {[
              { type: 'credit', desc: isRTL ? 'دفع طلب DSH-001' : 'DSH-001 Payment', amount: '+₪125.50', time: '2 دقيقة' },
              { type: 'debit', desc: isRTL ? 'تسوية كابتن' : 'Captain Settlement', amount: '-₪89.00', time: '15 دقيقة' },
              { type: 'credit', desc: isRTL ? 'شحن محفظة' : 'Wallet Top-up', amount: '+₪500.00', time: '1 ساعة' },
              { type: 'debit', desc: isRTL ? 'استرداد' : 'Refund', amount: '-₪45.00', time: '2 ساعة' },
            ].map((tx, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    tx.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <span>{tx.type === 'credit' ? '↓' : '↑'}</span>
                  </div>
                  <div>
                    <p className="font-medium text-sm">{tx.desc}</p>
                    <p className="text-xs text-gray-500">{tx.time}</p>
                  </div>
                </div>
                <span className={`font-bold ${tx.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                  {tx.amount}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// دفتر الأستاذ
function LedgerTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const [dateRange, setDateRange] = useState('today');
  const { entries, loading, fetchEntries } = useLedgerEntries();

  useEffect(() => {
    const dateFrom = dateRange === 'today' ? new Date().toISOString().split('T')[0] : undefined;
    const dateTo = dateRange === 'today' ? new Date().toISOString().split('T')[0] : undefined;
    fetchEntries({ date_from: dateFrom, date_to: dateTo, limit: 50 });
  }, [dateRange, fetchEntries]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2">
            {['today', 'week', 'month', 'custom'].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  dateRange === range
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {range === 'today' ? (isRTL ? 'اليوم' : 'Today') :
                 range === 'week' ? (isRTL ? 'الأسبوع' : 'Week') :
                 range === 'month' ? (isRTL ? 'الشهر' : 'Month') :
                 (isRTL ? 'مخصص' : 'Custom')}
              </button>
            ))}
          </div>
          <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
            {isRTL ? '📥 تصدير' : '📥 Export'}
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'المعرف' : 'ID'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'التاريخ' : 'Date'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'النوع' : 'Type'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الحساب' : 'Account'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'المبلغ' : 'Amount'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الرصيد' : 'Balance'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'جاري التحميل...' : 'Loading...'}
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'لا توجد قيود' : 'No entries'}
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-sm">{entry.id}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{entry.date}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      entry.credit ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {entry.credit ? (isRTL ? 'دائن' : 'Credit') : (isRTL ? 'مدين' : 'Debit')}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-sm">{entry.account_code}</td>
                  <td className={`px-6 py-4 font-medium ${entry.credit ? 'text-green-600' : 'text-red-600'}`}>
                    {entry.credit ? '+' : '-'}₪{entry.credit ? parseFloat(entry.credit.amount).toFixed(2) : entry.debit ? parseFloat(entry.debit.amount).toFixed(2) : '0.00'}
                  </td>
                  <td className="px-6 py-4 font-medium">
                    {entry.balance ? `₪${parseFloat(entry.balance.amount).toLocaleString()}` : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// التسويات
function SettlementsTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { settlements, loading, approveSettlement } = useSettlements();

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      pending: { label: isRTL ? 'معلق' : 'Pending', color: 'yellow' },
      processing: { label: isRTL ? 'قيد المعالجة' : 'Processing', color: 'blue' },
      completed: { label: isRTL ? 'مكتمل' : 'Completed', color: 'green' },
      failed: { label: isRTL ? 'فشل' : 'Failed', color: 'red' },
    };
    const { label, color } = statusMap[status] || statusMap.pending;
    const colorClasses: Record<string, string> = {
      yellow: 'bg-yellow-100 text-yellow-700',
      blue: 'bg-blue-100 text-blue-700',
      green: 'bg-green-100 text-green-700',
      red: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses[color]}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Settlement Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm text-gray-500 mb-2">{isRTL ? 'تسويات معلقة' : 'Pending Settlements'}</h3>
          <p className="text-2xl font-bold text-yellow-600">₪45,678</p>
          <p className="text-sm text-gray-500 mt-1">12 {isRTL ? 'تسوية' : 'settlements'}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm text-gray-500 mb-2">{isRTL ? 'قيد المعالجة' : 'Processing'}</h3>
          <p className="text-2xl font-bold text-blue-600">₪23,456</p>
          <p className="text-sm text-gray-500 mt-1">5 {isRTL ? 'تسويات' : 'settlements'}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-sm text-gray-500 mb-2">{isRTL ? 'مكتملة هذا الأسبوع' : 'Completed This Week'}</h3>
          <p className="text-2xl font-bold text-green-600">₪156,789</p>
          <p className="text-sm text-gray-500 mt-1">89 {isRTL ? 'تسوية' : 'settlements'}</p>
        </div>
      </div>

      {/* Settlements Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'التسويات' : 'Settlements'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ تسوية جديدة' : '+ New Settlement'}
          </button>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'المعرف' : 'ID'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'المستلم' : 'Recipient'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'المبلغ' : 'Amount'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الحالة' : 'Status'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'تاريخ الاستحقاق' : 'Due Date'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الإجراءات' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'جاري التحميل...' : 'Loading...'}
                </td>
              </tr>
            ) : settlements.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  {isRTL ? 'لا توجد تسويات' : 'No settlements'}
                </td>
              </tr>
            ) : (
              settlements.map((settlement) => (
                <tr key={settlement.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-sm">{settlement.id}</td>
                  <td className="px-6 py-4">{settlement.recipient_name}</td>
                  <td className="px-6 py-4 font-medium">₪{parseFloat(settlement.amount.amount).toLocaleString()}</td>
                  <td className="px-6 py-4">{getStatusBadge(settlement.status)}</td>
                  <td className="px-6 py-4 text-gray-500">{settlement.due_date}</td>
                  <td className="px-6 py-4">
                    {settlement.status === 'pending' && (
                      <button
                        onClick={() => approveSettlement(settlement.id)}
                        className="text-primary hover:text-primary/80 text-sm font-medium"
                      >
                        {isRTL ? 'معالجة' : 'Process'}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// المحفظة والحركات
function WalletTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  return (
    <div className="space-y-6">
      {/* Wallet Overview */}
      <div className="bg-gradient-to-r from-primary to-primary/80 rounded-xl p-6 text-white">
        <h3 className="text-lg font-medium mb-2">{isRTL ? 'إجمالي رصيد المحافظ' : 'Total Wallet Balance'}</h3>
        <p className="text-4xl font-bold">₪567,890.00</p>
        <div className="mt-4 flex gap-6">
          <div>
            <p className="text-sm opacity-80">{isRTL ? 'محافظ نشطة' : 'Active Wallets'}</p>
            <p className="text-xl font-bold">12,847</p>
          </div>
          <div>
            <p className="text-sm opacity-80">{isRTL ? 'معاملات اليوم' : 'Today Transactions'}</p>
            <p className="text-xl font-bold">3,456</p>
          </div>
        </div>
      </div>

      {/* Wallet Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: isRTL ? 'إيداعات اليوم' : 'Today Deposits', value: '₪45,678', icon: '↓', color: 'green' },
          { label: isRTL ? 'سحوبات اليوم' : 'Today Withdrawals', value: '₪23,456', icon: '↑', color: 'red' },
          { label: isRTL ? 'تحويلات' : 'Transfers', value: '₪12,345', icon: '↔', color: 'blue' },
          { label: isRTL ? 'مدفوعات' : 'Payments', value: '₪34,567', icon: '💳', color: 'purple' },
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{stat.icon}</span>
              <span className="text-sm text-gray-500">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// التسعير والرسوم
function PricingTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const pricingRules = [
    { service: 'DSH', rule: isRTL ? 'رسوم التوصيل الأساسية' : 'Base Delivery Fee', value: '₪5.00', type: 'fixed' },
    { service: 'DSH', rule: isRTL ? 'رسوم لكل كم' : 'Per KM Fee', value: '₪1.50', type: 'variable' },
    { service: 'AMN', rule: isRTL ? 'أجرة البداية' : 'Start Fare', value: '₪8.00', type: 'fixed' },
    { service: 'AMN', rule: isRTL ? 'أجرة لكل كم' : 'Per KM Rate', value: '₪2.50', type: 'variable' },
    { service: 'Platform', rule: isRTL ? 'عمولة المنصة' : 'Platform Commission', value: '15%', type: 'percentage' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">
            {isRTL ? 'قواعد التسعير' : 'Pricing Rules'}
          </h3>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            {isRTL ? '+ قاعدة جديدة' : '+ New Rule'}
          </button>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الخدمة' : 'Service'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'القاعدة' : 'Rule'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'القيمة' : 'Value'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'النوع' : 'Type'}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                {isRTL ? 'الإجراءات' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {pricingRules.map((rule, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                    {rule.service}
                  </span>
                </td>
                <td className="px-6 py-4">{rule.rule}</td>
                <td className="px-6 py-4 font-medium">{rule.value}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    rule.type === 'fixed' ? 'bg-gray-100 text-gray-700' :
                    rule.type === 'variable' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-purple-100 text-purple-700'
                  }`}>
                    {rule.type === 'fixed' ? (isRTL ? 'ثابت' : 'Fixed') :
                     rule.type === 'variable' ? (isRTL ? 'متغير' : 'Variable') :
                     (isRTL ? 'نسبة' : 'Percentage')}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button className="text-primary hover:text-primary/80 text-sm font-medium">
                    {isRTL ? 'تعديل' : 'Edit'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default FinanceDashboard;

