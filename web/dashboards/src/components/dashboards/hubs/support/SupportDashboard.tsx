/**
 * لوحة الدعم - Support Dashboard
 * إدارة التذاكر والمحادثات وقاعدة المعرفة
 */

'use client';

import React from 'react';
import {
  useSupportStats,
  useTickets,
  useChats,
  useKnowledgeBaseArticles,
  useSupportCases,
  useQualityMetrics,
  useAccountSnapshot,
} from '@/hooks/useSupport';

interface SupportDashboardProps {
  locale: string;
  activeTab: string;
}

export function SupportDashboard({ locale, activeTab }: SupportDashboardProps) {
  const isRTL = locale === 'ar';

  const renderTabContent = () => {
    switch (activeTab) {
      case 'TAB_SUPPORT_INBOX':
        return <InboxTab locale={locale} isRTL={isRTL} />;
      case 'TAB_SUPPORT_KNOWLEDGE':
        return <KnowledgeBaseTab locale={locale} isRTL={isRTL} />;
      case 'TAB_SUPPORT_CASES':
        return <CasesTab locale={locale} isRTL={isRTL} />;
      case 'TAB_SUPPORT_QUALITY':
        return <QualityTab locale={locale} isRTL={isRTL} />;
      default:
        return <InboxTab locale={locale} isRTL={isRTL} />;
    }
  };

  return <div className="space-y-6">{renderTabContent()}</div>;
}

// Tab: صندوق الوارد - Inbox
function InboxTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { stats, loading: statsLoading } = useSupportStats();
  const { tickets, loading: ticketsLoading, updateTicket } = useTickets();
  const { chats, loading: chatsLoading } = useChats();

  if (statsLoading || ticketsLoading || chatsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const getPriorityBadge = (priority: string) => {
    const priorityMap: Record<string, { label: string; color: string }> = {
      urgent: { label: isRTL ? 'عاجل' : 'Urgent', color: 'red' },
      high: { label: isRTL ? 'عالية' : 'High', color: 'orange' },
      medium: { label: isRTL ? 'متوسطة' : 'Medium', color: 'yellow' },
      low: { label: isRTL ? 'منخفضة' : 'Low', color: 'gray' },
    };
    const { label, color } = priorityMap[priority] || priorityMap.low;
    const colorClasses: Record<string, string> = {
      red: 'bg-red-100 text-red-700',
      orange: 'bg-orange-100 text-orange-700',
      yellow: 'bg-yellow-100 text-yellow-700',
      gray: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses[color]}`}>
        {label}
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      open: { label: isRTL ? 'مفتوحة' : 'Open', color: 'blue' },
      in_progress: { label: isRTL ? 'قيد المعالجة' : 'In Progress', color: 'yellow' },
      resolved: { label: isRTL ? 'تم الحل' : 'Resolved', color: 'green' },
      closed: { label: isRTL ? 'مغلقة' : 'Closed', color: 'gray' },
    };
    const { label, color } = statusMap[status] || statusMap.open;
    const colorClasses: Record<string, string> = {
      blue: 'bg-blue-100 text-blue-700',
      yellow: 'bg-yellow-100 text-yellow-700',
      green: 'bg-green-100 text-green-700',
      gray: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses[color]}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">🎫</span>
            <span className="text-sm text-gray-500">{isRTL ? 'تذاكر مفتوحة' : 'Open Tickets'}</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats?.openTickets || 0}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">⏳</span>
            <span className="text-sm text-gray-500">{isRTL ? 'في الانتظار' : 'Pending'}</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats?.pendingTickets || 0}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">✅</span>
            <span className="text-sm text-gray-500">{isRTL ? 'تم الحل اليوم' : 'Resolved Today'}</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats?.resolvedToday || 0}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">⏱️</span>
            <span className="text-sm text-gray-500">{isRTL ? 'متوسط وقت الرد' : 'Avg Response Time'}</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats?.avgResponseTime || '0'}</p>
        </div>
      </div>

      {/* Tickets and Chats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tickets Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-900">
              {isRTL ? 'التذاكر الأخيرة' : 'Recent Tickets'}
            </h3>
            <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
              {isRTL ? '+ تذكرة جديدة' : '+ New Ticket'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المعرف' : 'ID'}</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الموضوع' : 'Subject'}</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الأولوية' : 'Priority'}</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tickets.slice(0, 5).map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-gray-50 cursor-pointer">
                    <td className="px-4 py-3 font-mono text-sm">{ticket.id}</td>
                    <td className="px-4 py-3 font-medium">{ticket.subject}</td>
                    <td className="px-4 py-3">{getPriorityBadge(ticket.priority)}</td>
                    <td className="px-4 py-3">{getStatusBadge(ticket.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active Chats */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900">
              {isRTL ? 'المحادثات النشطة' : 'Active Chats'}
            </h3>
          </div>
          <div className="divide-y divide-gray-200">
            {chats.slice(0, 5).map((chat) => (
              <div key={chat.id} className="p-4 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{chat.customer_name || chat.customer_id}</span>
                  {chat.unread_count > 0 && (
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                      {chat.unread_count}
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-500">
                  {chat.last_message_at
                    ? new Date(chat.last_message_at).toLocaleString(isRTL ? 'ar' : 'en')
                    : isRTL
                    ? 'لا توجد رسائل'
                    : 'No messages'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Tab: قاعدة المعرفة - Knowledge Base
function KnowledgeBaseTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { articles, loading, createArticle } = useKnowledgeBaseArticles();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {isRTL ? 'قاعدة المعرفة' : 'Knowledge Base'}
          </h2>
          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            {isRTL ? '+ مقال جديد' : '+ New Article'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((article) => (
            <div
              key={article.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
            >
              <h3 className="font-bold text-gray-900 mb-2">{article.title}</h3>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{article.content}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{article.category}</span>
                <span>•</span>
                <span>{article.views} {isRTL ? 'مشاهدة' : 'views'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Tab: الحالات والتصعيد - Cases & Escalations
function CasesTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { cases, loading } = useSupportCases();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  const getCaseTypeBadge = (type: string) => {
    const typeMap: Record<string, { label: string; color: string }> = {
      escalation: { label: isRTL ? 'تصعيد' : 'Escalation', color: 'red' },
      complaint: { label: isRTL ? 'شكوى' : 'Complaint', color: 'orange' },
      refund: { label: isRTL ? 'استرداد' : 'Refund', color: 'yellow' },
      other: { label: isRTL ? 'أخرى' : 'Other', color: 'gray' },
    };
    const { label, color } = typeMap[type] || typeMap.other;
    const colorClasses: Record<string, string> = {
      red: 'bg-red-100 text-red-700',
      orange: 'bg-orange-100 text-orange-700',
      yellow: 'bg-yellow-100 text-yellow-700',
      gray: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses[color]}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {isRTL ? 'الحالات والتصعيد' : 'Cases & Escalations'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'المعرف' : 'ID'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'العميل' : 'Customer'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'النوع' : 'Type'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'الحالة' : 'Status'}</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">{isRTL ? 'تاريخ الإنشاء' : 'Created'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {cases.map((caseItem) => (
                <tr key={caseItem.id} className="hover:bg-gray-50 cursor-pointer">
                  <td className="px-4 py-3 font-mono text-sm">{caseItem.id}</td>
                  <td className="px-4 py-3">{caseItem.customer_name || caseItem.customer_id}</td>
                  <td className="px-4 py-3">{getCaseTypeBadge(caseItem.type)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      caseItem.status === 'open' ? 'bg-blue-100 text-blue-700' :
                      caseItem.status === 'investigating' ? 'bg-yellow-100 text-yellow-700' :
                      caseItem.status === 'resolved' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {caseItem.status === 'open' ? (isRTL ? 'مفتوحة' : 'Open') :
                       caseItem.status === 'investigating' ? (isRTL ? 'قيد التحقيق' : 'Investigating') :
                       caseItem.status === 'resolved' ? (isRTL ? 'تم الحل' : 'Resolved') :
                       (isRTL ? 'مغلقة' : 'Closed')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(caseItem.created_at).toLocaleDateString(isRTL ? 'ar' : 'en')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Tab: الجودة - Quality
function QualityTab({ locale, isRTL }: { locale: string; isRTL: boolean }) {
  const { metrics, loading } = useQualityMetrics();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">{isRTL ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          {isRTL ? 'مقاييس الجودة' : 'Quality Metrics'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {metrics.map((metric) => (
            <div key={metric.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{metric.metric_name}</span>
                <span className={`text-xs font-medium ${
                  metric.trend === 'up' ? 'text-green-600' :
                  metric.trend === 'down' ? 'text-red-600' :
                  'text-gray-600'
                }`}>
                  {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-gray-900">{metric.value}</span>
                <span className="text-sm text-gray-500">/ {metric.target}</span>
              </div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    metric.value >= metric.target ? 'bg-green-500' : 'bg-yellow-500'
                  }`}
                  style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SupportDashboard;
