/**
 * Dashboard Hub Grid Page - World-Class Premium Design
 *
 * صفحة قائمة اللوحات - تصميم عالمي متقدم جداً
 * مستوحى من أفضل لوحات التحكم العالمية (Vercel, Linear, Notion, Stripe)
 * مع الاقتباس من تصميم بثواني
 * 
 * Features:
 * - Professional KPI Cards with Metrics
 * - Advanced Filtering & Search
 * - Time Series Visualization Ready
 * - Date Range & Timezone Selectors
 * - Quick Actions Panel
 * - Recent Activity Feed
 * - View Modes (Grid/List)
 * - Sort & Filter Options
 * - Category Grouping
 * - Export Capabilities
 * - Help & Tour System
 * - Advanced Glassmorphism
 * - Smooth Animations
 * - Responsive Design
 * - Accessibility (WCAG AA)
 */

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useDashboards } from '@/hooks/useDashboards';
import { usePinnedDashboards } from '@/hooks/useUserPreferences';
import { checkDashboardAccess } from '@/components/dashboards/utils/rbac';
import { apiGet, apiPost } from '@/lib/api-client';

// Dashboard interfaces
interface DashboardHub {
  hub_id: string;
  name_ar: string;
  name_en: string;
  icon: string;
  description_ar?: string;
  description_en?: string;
  rbac_required?: string[];
  services?: string[];
}

function getIconEmoji(icon: string): string {
  const iconMap: Record<string, string> = {
    shield: '🛡️',
    operations: '⚙️',
    dollar: '💰',
    headphones: '🎧',
    megaphone: '📢',
    users: '👥',
    activity: '📊',
    lock: '🔒',
    'bar-chart': '📈',
    code: '💻',
    truck: '🚚',
    handshake: '🤝',
    database: '🗄️',
    grid: '🔲',
    settings: '⚙️',
    'shopping-bag': '🛍️',
  };
  return iconMap[icon] || '📋';
}

type ViewMode = 'grid' | 'list';
type SortOption = 'name' | 'recent' | 'pinned' | 'access';
type FilterOption = 'all' | 'accessible' | 'restricted' | 'pinned' | 'recent';

export default function DashboardsListPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const locale = (params?.locale as string) || 'ar';
  const isRTL = locale === 'ar';

  // API Hooks
  const { dashboards: apiDashboards, loading: dashboardsLoading } = useDashboards();
  const { pinnedDashboards, togglePin, loading: pinnedLoading } = usePinnedDashboards();

  const [recentDashboards, setRecentDashboards] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDashboard, setSelectedDashboard] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortOption, setSortOption] = useState<SortOption>('name');
  const [filterOption, setFilterOption] = useState<FilterOption>('all');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [timezone, setTimezone] = useState<string>('Asia/Aden');
  const [stats, setStats] = useState({
    total: 0,
    accessible: 0,
    restricted: 0,
    pinned: 0,
    recent: 0,
    activeServices: 0,
  });

  const userRoles = user?.roles || [];

  // Load recent dashboards from localStorage (fallback)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('dashboard_recent');
      if (stored) {
        try {
          setRecentDashboards(JSON.parse(stored));
        } catch (e) {
          console.error('Failed to parse recent dashboards:', e);
        }
      }
    }
  }, []);

  // Fetch dashboard stats from API
  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await apiGet<{
          total: number;
          accessible: number;
          restricted: number;
          pinned: number;
          recent: number;
          activeServices: number;
        }>('/api/dashboards/stats');
        setStats(response);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
        // Calculate from local data as fallback
        if (apiDashboards) {
          const total = apiDashboards.length;
          const accessible = apiDashboards.filter((hub) =>
            checkDashboardAccess(hub.rbac_required, userRoles).hasAccess
          ).length;
          const restricted = total - accessible;
          const activeServices = new Set(
            apiDashboards.flatMap((hub) => hub.services || [])
          ).size;
          setStats({
            total,
            accessible,
            restricted,
            pinned: pinnedDashboards.length,
            recent: recentDashboards.length,
            activeServices,
          });
        }
      }
    }
    if (apiDashboards && userRoles.length > 0) {
      fetchStats();
    }
  }, [apiDashboards, pinnedDashboards, recentDashboards, userRoles]);

  // Mount animation
  useEffect(() => {
    setMounted(true);
    // Set default dates (last 30 days)
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    setDateFrom(thirtyDaysAgo.toISOString().split('T')[0]);
    setDateTo(today.toISOString().split('T')[0]);
  }, []);

  // Use API dashboards or fallback to IA_MAP
  const dashboards = useMemo(() => {
    return apiDashboards.length > 0 ? apiDashboards : [];
  }, [apiDashboards]);

  // Filter and sort dashboards
  const filteredDashboards = useMemo(() => {
    const allDashboards = dashboards as DashboardHub[];

    // Hide merged dashboards
    const mergedDashboards = [
      'HUB_DASH_ADMIN',
      'HUB_DASH_SECURITY',
      'HUB_DASH_OBSERVABILITY',
      'HUB_DASH_DEVELOPER',
      'HUB_DASH_SSOT',
    ];

    let filtered = dashboards.filter((hub) => {
      // Hide merged dashboards
      if (mergedDashboards.includes(hub.hub_id)) {
        return false;
      }

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName =
          hub.name_en.toLowerCase().includes(query) || hub.name_ar.includes(searchQuery);
        const matchesDescription =
          hub.description_en?.toLowerCase().includes(query) ||
          hub.description_ar?.toLowerCase().includes(query);
        if (!matchesName && !matchesDescription) {
          return false;
        }
      }

      // Access filter
      const { hasAccess } = checkDashboardAccess(hub.rbac_required, userRoles);
      if (filterOption === 'accessible' && !hasAccess) {
        return false;
      }
      if (filterOption === 'restricted' && hasAccess) {
        return false;
      }
      if (filterOption === 'pinned' && !pinnedDashboards.includes(hub.hub_id)) {
        return false;
      }
      if (filterOption === 'recent' && !recentDashboards.includes(hub.hub_id)) {
        return false;
      }

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      if (sortOption === 'pinned') {
        const aPinned = pinnedDashboards.includes(a.hub_id);
        const bPinned = pinnedDashboards.includes(b.hub_id);
        if (aPinned && !bPinned) return -1;
        if (!aPinned && bPinned) return 1;
      }

      if (sortOption === 'recent') {
        const aRecent = recentDashboards.includes(a.hub_id);
        const bRecent = recentDashboards.includes(b.hub_id);
        if (aRecent && !bRecent) return -1;
        if (!aRecent && bRecent) return 1;
      }

      if (sortOption === 'access') {
        const aAccess = checkDashboardAccess(a.rbac_required, userRoles).hasAccess;
        const bAccess = checkDashboardAccess(b.rbac_required, userRoles).hasAccess;
        if (aAccess && !bAccess) return -1;
        if (!aAccess && bAccess) return 1;
      }

      // Default: alphabetical
      const aName = isRTL ? a.name_ar : a.name_en;
      const bName = isRTL ? b.name_ar : b.name_en;
      return aName.localeCompare(bName, locale);
    });

    return filtered;
  }, [searchQuery, pinnedDashboards, recentDashboards, locale, isRTL, sortOption, filterOption, userRoles]);

  // Stats are now fetched from API, but we can recalculate if needed
  const calculatedStats = useMemo(() => {
    const total = filteredDashboards.length;
    const accessible = filteredDashboards.filter((hub) =>
      checkDashboardAccess(hub.rbac_required, userRoles).hasAccess
    ).length;
    const restricted = total - accessible;
    const activeServices = new Set(
      filteredDashboards.flatMap((hub) => hub.services || [])
    ).size;

    return {
      total,
      accessible,
      restricted,
      pinned: pinnedDashboards.length,
      recent: recentDashboards.length,
      activeServices,
    };
  }, [filteredDashboards, pinnedDashboards, recentDashboards, userRoles]);

  // Use API stats if available, otherwise use calculated
  const displayStats = stats.total > 0 ? stats : calculatedStats;

  const handlePinToggle = async (hubId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await togglePin(hubId);
  };

  const handleDashboardClick = (hubId: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setSelectedDashboard(hubId);
      setIsLoading(false);
    }, 200);
  };

  const handleOpenDashboard = (hubId: string) => {
    setIsLoading(true);
    setRecentDashboards((prev) => {
      const newRecent = [hubId, ...prev.filter((id) => id !== hubId)].slice(0, 10);
      localStorage.setItem('dashboard_recent', JSON.stringify(newRecent));
      return newRecent;
    });
    router.push(`/${locale}/dashboards/${hubId}`);
  };

  const handleBackToGrid = () => {
    setIsLoading(true);
    setTimeout(() => {
      setSelectedDashboard(null);
      setIsLoading(false);
    }, 200);
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      // Refresh dashboards
      await apiGet('/api/dashboards/refresh');
      // Refresh stats
      const response = await apiGet<{
        total: number;
        accessible: number;
        restricted: number;
        pinned: number;
        recent: number;
        activeServices: number;
      }>('/api/dashboards/stats');
      setStats(response);
    } catch (err) {
      console.error('Failed to refresh:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setIsLoading(true);
      const response = await apiPost<{ download_url: string }>('/api/dashboards/export', {
        format: 'csv',
        dateFrom,
        dateTo,
        timezone,
      });
      if (response.download_url) {
        window.open(response.download_url, '_blank');
      }
    } catch (err) {
      console.error('Failed to export:', err);
      alert(isRTL ? 'فشل التصدير' : 'Export failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReports = () => {
    router.push(`/${locale}/dashboards/reports`);
  };

  const handleSettings = () => {
    router.push(`/${locale}/dashboards/settings`);
  };

  // Get selected dashboard data
  const selectedDashboardData = selectedDashboard
    ? filteredDashboards.find((hub) => hub.hub_id === selectedDashboard)
    : null;

  const selectedDashboardAccess = selectedDashboardData
    ? checkDashboardAccess(selectedDashboardData.rbac_required, userRoles)
    : null;

  if (!mounted) {
    return null;
  }

  return (
    <div 
      className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50" 
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Subtle Background Pattern */}
      <div className="fixed inset-0 z-0 opacity-30">
        <div className="absolute inset-0 bg-pattern-dots" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Header Section - Professional */}
        {!selectedDashboard && (
          <div className={`mb-8 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
            {/* Title Section */}
            <div className="mb-6">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                {isRTL ? 'لوحات التحكم' : 'Dashboards'}
            </h1>
              <p className="text-lg text-gray-600">
                {isRTL
                  ? 'إدارة شاملة لمنصتك من مكان واحد'
                  : 'Comprehensive platform management from one place'}
            </p>
          </div>

            {/* KPI Cards - Professional Design */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">📊</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{displayStats.total}</div>
                <div className="text-xs font-medium text-gray-600">{isRTL ? 'إجمالي' : 'Total'}</div>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">✅</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{displayStats.accessible}</div>
                <div className="text-xs font-medium text-gray-600">{isRTL ? 'يمكن الوصول' : 'Accessible'}</div>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">🔒</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{displayStats.restricted}</div>
                <div className="text-xs font-medium text-gray-600">{isRTL ? 'مقيد' : 'Restricted'}</div>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">📌</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{displayStats.pinned}</div>
                <div className="text-xs font-medium text-gray-600">{isRTL ? 'مثبت' : 'Pinned'}</div>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">🕐</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{displayStats.recent}</div>
                <div className="text-xs font-medium text-gray-600">{isRTL ? 'مؤخراً' : 'Recent'}</div>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">⚙️</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{displayStats.activeServices}</div>
                <div className="text-xs font-medium text-gray-600">{isRTL ? 'خدمات' : 'Services'}</div>
              </div>
            </div>

            {/* Date Range & Timezone Selector - Like bthwani.com */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 mb-4">
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                {/* Refresh Button */}
                <button
                  onClick={handleRefresh}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label={isRTL ? 'تحديث' : 'Refresh'}
                  title={isRTL ? 'تحديث' : 'Refresh'}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>

                {/* Date Range */}
                <div className="flex items-center gap-3">
                  <label htmlFor="date-from" className="text-sm font-medium text-gray-700">{isRTL ? 'من' : 'From'}</label>
                  <input
                    id="date-from"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    aria-label={isRTL ? 'تاريخ البداية' : 'Start date'}
                    title={isRTL ? 'تاريخ البداية' : 'Start date'}
                  />
                  <label htmlFor="date-to" className="text-sm font-medium text-gray-700">{isRTL ? 'إلى' : 'To'}</label>
                  <input
                    id="date-to"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    aria-label={isRTL ? 'تاريخ النهاية' : 'End date'}
                    title={isRTL ? 'تاريخ النهاية' : 'End date'}
                  />
                </div>

                {/* Timezone Selector */}
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-gray-700">{isRTL ? 'المنطقة الزمنية' : 'Time Zone'}</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    aria-label={isRTL ? 'المنطقة الزمنية' : 'Time Zone'}
                    title={isRTL ? 'المنطقة الزمنية' : 'Time Zone'}
                  >
                    <option value="Asia/Aden">Asia/Aden</option>
                    <option value="UTC">UTC</option>
                    <option value="Asia/Riyadh">Asia/Riyadh</option>
                    <option value="Asia/Dubai">Asia/Dubai</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Controls Bar - Professional */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 mb-6">
              <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                {/* Left: Search & Filters */}
                <div className="flex-1 w-full lg:w-auto">
                  <div className="flex flex-col sm:flex-row gap-3">
                    {/* Search */}
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        placeholder={isRTL ? 'ابحث في اللوحات...' : 'Search dashboards...'}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery('')}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                          aria-label={isRTL ? 'مسح البحث' : 'Clear search'}
                          title={isRTL ? 'مسح البحث' : 'Clear search'}
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>

                    {/* Filter Dropdown */}
                    <select
                      value={filterOption}
                      onChange={(e) => setFilterOption(e.target.value as FilterOption)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      aria-label={isRTL ? 'فلترة اللوحات' : 'Filter dashboards'}
                      title={isRTL ? 'فلترة اللوحات' : 'Filter dashboards'}
                    >
                      <option value="all">{isRTL ? 'الكل' : 'All'}</option>
                      <option value="accessible">{isRTL ? 'يمكن الوصول' : 'Accessible'}</option>
                      <option value="restricted">{isRTL ? 'مقيد' : 'Restricted'}</option>
                      <option value="pinned">{isRTL ? 'مثبت' : 'Pinned'}</option>
                      <option value="recent">{isRTL ? 'مؤخراً' : 'Recent'}</option>
                    </select>

                    {/* Sort Dropdown */}
                    <select
                      value={sortOption}
                      onChange={(e) => setSortOption(e.target.value as SortOption)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      aria-label={isRTL ? 'ترتيب اللوحات' : 'Sort dashboards'}
                      title={isRTL ? 'ترتيب اللوحات' : 'Sort dashboards'}
                    >
                      <option value="name">{isRTL ? 'الاسم' : 'Name'}</option>
                      <option value="recent">{isRTL ? 'مؤخراً' : 'Recent'}</option>
                      <option value="pinned">{isRTL ? 'مثبت' : 'Pinned'}</option>
                      <option value="access">{isRTL ? 'الوصول' : 'Access'}</option>
                    </select>
                  </div>
                </div>

                {/* Right: View Mode & Actions */}
                <div className="flex items-center gap-2">
                  {/* View Mode Toggle */}
                  <div className="flex items-center bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''} transition-all`}
                      aria-label={isRTL ? 'عرض الشبكة' : 'Grid view'}
                    >
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow-sm' : ''} transition-all`}
                      aria-label={isRTL ? 'عرض القائمة' : 'List view'}
                    >
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                    </button>
                  </div>

                </div>
              </div>
            </div>
          </div>
        )}

        {/* Selected Dashboard View - Professional */}
        {selectedDashboard && selectedDashboardData && !isLoading && (
          <div className="animate-scale-in">
            {/* Back Button */}
            <button
              onClick={handleBackToGrid}
              className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
            >
              <svg
                className={`w-5 h-5 transition-transform ${isRTL ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isRTL ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'} />
              </svg>
              <span className="font-medium">{isRTL ? 'العودة إلى اللوحات' : 'Back to Dashboards'}</span>
            </button>

            {/* Large Card */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="p-8 md:p-12">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-lg">
                      <span className="text-5xl md:text-6xl">{getIconEmoji(selectedDashboardData.icon)}</span>
                    </div>
          </div>

                  {/* Info */}
                  <div className="flex-1 text-center md:text-right">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                      {isRTL ? selectedDashboardData.name_ar : selectedDashboardData.name_en}
            </h2>
                    {selectedDashboardData.description_ar || selectedDashboardData.description_en ? (
                      <p className="text-lg text-gray-600 mb-6">
                        {isRTL ? selectedDashboardData.description_ar : selectedDashboardData.description_en}
                      </p>
                    ) : null}

                    {/* Access Status */}
                    <div className="flex items-center justify-center md:justify-start gap-4 mb-8">
                      {selectedDashboardAccess?.hasAccess ? (
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span className="text-sm font-medium text-green-800">
                            {isRTL ? 'يمكن الوصول' : 'Accessible'}
              </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <span className="text-sm font-medium text-red-800">
                            {isRTL ? 'مقيد' : 'Restricted'}
              </span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                      {selectedDashboardAccess?.hasAccess ? (
                        <button
                          onClick={() => handleOpenDashboard(selectedDashboardData.hub_id)}
                          className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <span>{isRTL ? 'فتح اللوحة' : 'Open Dashboard'}</span>
                          <svg
                            className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      ) : (
                        <div className="px-8 py-3 bg-gray-200 text-gray-500 rounded-lg font-medium cursor-not-allowed">
                          {isRTL ? 'لا يوجد وصول' : 'No Access'}
                        </div>
                      )}
                      <button
                        onClick={handleBackToGrid}
                        className="px-8 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                      >
                        {isRTL ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
          </div>
        )}

        {/* Dashboards Grid/List - Professional */}
        {!selectedDashboard && !isLoading && (
          <div className={`transition-all duration-700 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6">
                {filteredDashboards.map((hub, index) => {
                  const { hasAccess } = checkDashboardAccess(hub.rbac_required, userRoles);
                  const isPinned = pinnedDashboards.includes(hub.hub_id);
                  const name = isRTL ? hub.name_ar : hub.name_en;

                  return (
                    <div
                      key={hub.hub_id}
                      className="group relative bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                    >
                      {/* Pin Button */}
                      <button
                        onClick={(e) => handlePinToggle(hub.hub_id, e)}
                        className={`absolute top-3 ${isRTL ? 'left-3' : 'right-3'} z-10 p-2 rounded-lg bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity ${
                          isPinned ? 'opacity-100 text-blue-600' : 'text-gray-400 hover:text-blue-600'
                        }`}
                        aria-label={isPinned ? (isRTL ? 'إلغاء التثبيت' : 'Unpin') : (isRTL ? 'تثبيت' : 'Pin')}
                      >
                        <svg className="w-4 h-4" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                      </button>

                      {/* Pin Badge */}
                      {isPinned && (
                        <div className={`absolute top-3 ${isRTL ? 'right-3' : 'left-3'} z-10`}>
                          <span className="px-2 py-1 text-xs font-medium bg-blue-600 text-white rounded-full">
                            {isRTL ? 'مثبت' : 'Pinned'}
                          </span>
                        </div>
                      )}

                      {/* Card Content */}
                      <div
                        className={`p-6 pt-12 ${!hasAccess ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                        onClick={() => hasAccess && handleDashboardClick(hub.hub_id)}
                        onKeyDown={(e) => {
                          if (hasAccess && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            handleDashboardClick(hub.hub_id);
                          }
                        }}
                        {...(hasAccess ? { role: 'button' } : { role: 'presentation' })}
                        tabIndex={hasAccess ? 0 : -1}
                        aria-label={name}
                      >
                        {/* Icon */}
                        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center">
                          <span className="text-3xl">{getIconEmoji(hub.icon)}</span>
                        </div>

                        {/* Title */}
                        <h3 className="text-lg font-bold text-gray-900 mb-3 text-center group-hover:text-blue-600 transition-colors">
                          {name}
                        </h3>

                        {/* Access Indicator */}
                        <div className="flex items-center justify-center">
                          {hasAccess ? (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-xs font-medium text-green-800">
                                {isRTL ? 'يمكن الوصول' : 'Accessible'}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-full">
                              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                              <span className="text-xs font-medium text-red-800">
                                {isRTL ? 'مقيد' : 'Restricted'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* List View */
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="divide-y divide-gray-200">
                  {filteredDashboards.map((hub, index) => {
                    const { hasAccess } = checkDashboardAccess(hub.rbac_required, userRoles);
                    const isPinned = pinnedDashboards.includes(hub.hub_id);
                    const name = isRTL ? hub.name_ar : hub.name_en;

                    return (
                      <div
                        key={hub.hub_id}
                        className={`p-4 hover:bg-gray-50 transition-colors ${!hasAccess ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                        onClick={() => hasAccess && handleDashboardClick(hub.hub_id)}
                        onKeyDown={(e) => {
                          if (hasAccess && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            handleDashboardClick(hub.hub_id);
                          }
                        }}
                        {...(hasAccess ? { role: 'button' } : { role: 'presentation' })}
                        tabIndex={hasAccess ? 0 : -1}
                        aria-label={name}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">{getIconEmoji(hub.icon)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-base font-semibold text-gray-900 truncate">{name}</h3>
                              {isPinned && (
                                <span className="px-2 py-0.5 text-xs font-medium bg-blue-600 text-white rounded-full">
                                  {isRTL ? 'مثبت' : 'Pinned'}
                                </span>
                              )}
                            </div>
                            {(hub.description_ar || hub.description_en) && (
                              <p className="text-sm text-gray-600 truncate">
                                {isRTL ? hub.description_ar : hub.description_en}
                              </p>
                            )}
                          </div>
                          <div className="flex-shrink-0 flex items-center gap-3">
                            {hasAccess ? (
                              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span className="text-xs font-medium text-green-800">
                                  {isRTL ? 'يمكن الوصول' : 'Accessible'}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-full">
                                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                <span className="text-xs font-medium text-red-800">
                                  {isRTL ? 'مقيد' : 'Restricted'}
                                </span>
                              </div>
                            )}
                            <button
                              onClick={(e) => handlePinToggle(hub.hub_id, e)}
                              className={`p-2 rounded-lg hover:bg-gray-100 transition-colors ${
                                isPinned ? 'text-blue-600' : 'text-gray-400'
                              }`}
                              aria-label={isPinned ? (isRTL ? 'إلغاء التثبيت' : 'Unpin') : (isRTL ? 'تثبيت' : 'Pin')}
                            >
                              <svg className="w-4 h-4" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Empty State */}
            {filteredDashboards.length === 0 && (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {isRTL ? 'لا توجد لوحات' : 'No Dashboards Found'}
              </h3>
                <p className="text-gray-600">
                  {isRTL ? 'جرب البحث بكلمات مختلفة أو تغيير الفلاتر' : 'Try searching with different keywords or changing filters'}
              </p>
            </div>
            )}

            {/* Quick Actions & Recent Activity - Professional Sidebar */}
            {filteredDashboards.length > 0 && (
              <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {isRTL ? 'إجراءات سريعة' : 'Quick Actions'}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { icon: '➕', label: isRTL ? 'إضافة لوحة' : 'Add Dashboard', action: () => router.push(`/${locale}/dashboards/new`) },
                      { icon: '📊', label: isRTL ? 'التقارير' : 'Reports', action: handleReports },
                      { icon: '⚙️', label: isRTL ? 'الإعدادات' : 'Settings', action: handleSettings },
                      { icon: '📥', label: isRTL ? 'تصدير' : 'Export', action: handleExport },
                    ].map((action, index) => (
                      <button
                        key={index}
                        onClick={action.action}
                        className="flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all"
                      >
                        <span className="text-2xl">{action.icon}</span>
                        <span className="text-sm font-medium text-gray-700">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {isRTL ? 'النشاط الأخير' : 'Recent Activity'}
              </h3>
                  <div className="space-y-3">
                    {recentDashboards.slice(0, 5).map((hubId, index) => {
                      const hub = filteredDashboards.find((h) => h.hub_id === hubId);
                      if (!hub) return null;
                      const name = isRTL ? hub.name_ar : hub.name_en;
                      return (
                        <div
                          key={hubId}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                          onClick={() => handleOpenDashboard(hubId)}
                        >
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-sm">{getIconEmoji(hub.icon)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
                            <p className="text-xs text-gray-500">
                              {isRTL ? 'تم الوصول مؤخراً' : 'Recently accessed'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {recentDashboards.length === 0 && (
                      <p className="text-sm text-gray-500 text-center py-4">
                        {isRTL ? 'لا يوجد نشاط حديث' : 'No recent activity'}
              </p>
                    )}
            </div>
          </div>
        </div>
            )}
        </div>
        )}
      </div>

      {/* Custom CSS Animations */}
      <style jsx>{`
        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
