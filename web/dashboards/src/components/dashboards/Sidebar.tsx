'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { checkDashboardAccess } from './utils/rbac';

// Import IA_MAP - adjust path as needed
// In a real app, this would be loaded from an API or static import
import iaMapData from '@/IA_MAP.json';

const iaMap = iaMapData as {
  structure: {
    dashboards: DashboardHub[];
  };
};

interface DashboardHub {
  hub_id: string;
  name_ar: string;
  name_en: string;
  icon: string;
  description_ar?: string;
  description_en?: string;
  rbac_required?: string[];
  services?: string[];
  tabs?: Array<{
    tab_id: string;
    name_ar: string;
    name_en: string;
    service?: string;
    screens?: string[];
  }>;
}

interface DashboardHubCardProps {
  hub: DashboardHub;
  isPinned: boolean;
  isRecent: boolean;
  hasAccess: boolean;
  accessWarning?: string;
  onPinToggle: (hubId: string) => void;
  onClick: (hubId: string) => void;
  locale: string;
}

const DashboardHubCard: React.FC<DashboardHubCardProps> = ({
  hub,
  isPinned,
  isRecent,
  hasAccess,
  accessWarning,
  onPinToggle,
  onClick,
  locale,
}) => {
  const { t } = useTranslation();
  const isRTL = locale === 'ar';
  const name = isRTL ? hub.name_ar : hub.name_en;
  const description = isRTL ? hub.description_ar : hub.description_en;

  const handleClick = () => {
    if (hasAccess) {
      onClick(hub.hub_id);
    }
  };

  const handlePinClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPinToggle(hub.hub_id);
  };

  return (
    <div
      className={`
        relative group
        bg-white rounded-lg shadow-md
        border-2 transition-all duration-200
        hover:shadow-xl hover:border-primary/50
        ${hasAccess ? 'cursor-pointer hover:-translate-y-1' : 'cursor-not-allowed opacity-60'}
        ${isPinned ? 'border-primary' : 'border-gray-200'}
      `}
      onClick={handleClick}
      role="button"
      tabIndex={hasAccess ? 0 : -1}
      aria-label={name}
      aria-disabled={!hasAccess}
    >
      {/* Pin Button */}
      <button
        onClick={handlePinClick}
        className={`
          absolute top-2 right-2 z-10
          p-1.5 rounded-full
          transition-colors duration-200
          ${isPinned ? 'text-primary bg-primary/10' : 'text-gray-400 hover:text-primary hover:bg-gray-100'}
        `}
        aria-label={isPinned ? t('sidebar.unpin', 'إلغاء التثبيت') : t('sidebar.pin', 'تثبيت')}
        title={isPinned ? t('sidebar.unpin', 'إلغاء التثبيت') : t('sidebar.pin', 'تثبيت')}
      >
        <svg
          className="w-4 h-4"
          fill={isPinned ? 'currentColor' : 'none'}
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
          />
        </svg>
      </button>

      {/* Badges */}
      <div className="absolute top-2 left-2 flex gap-1 z-10">
        {isPinned && (
          <span className="px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-full">
            {t('sidebar.pinned', 'مثبت')}
          </span>
        )}
        {isRecent && !isPinned && (
          <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
            {t('sidebar.recent', 'حديث')}
          </span>
        )}
      </div>

      {/* Access Warning */}
      {!hasAccess && accessWarning && (
        <div className="absolute inset-0 bg-yellow-50/90 border-2 border-yellow-300 rounded-lg flex items-center justify-center p-4">
          <div className="text-center">
            <svg
              className="w-8 h-8 text-yellow-600 mx-auto mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <p className="text-sm font-medium text-yellow-800">{accessWarning}</p>
          </div>
        </div>
      )}

      {/* Card Content */}
      <div className="p-6 pt-12">
        {/* Icon */}
        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full">
          <span className="text-3xl">{getIconEmoji(hub.icon)}</span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-gray-900 mb-2 text-center">{name}</h3>

        {/* Description */}
        {description && (
          <p className="text-sm text-gray-600 text-center mb-4 line-clamp-2">{description}</p>
        )}

        {/* Services Badge */}
        {hub.services && hub.services.length > 0 && (
          <div className="flex flex-wrap gap-1 justify-center mb-4">
            {hub.services.slice(0, 3).map((service) => (
              <span
                key={service}
                className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded"
              >
                {service}
              </span>
            ))}
            {hub.services.length > 3 && (
              <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                +{hub.services.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Access Indicator */}
        <div className="flex items-center justify-center gap-2 mt-4">
          {hasAccess ? (
            <>
              <svg
                className="w-4 h-4 text-green-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-xs text-green-600 font-medium">
                {t('sidebar.hasAccess', 'لديك وصول')}
              </span>
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4 text-red-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-xs text-red-600 font-medium">
                {t('sidebar.noAccess', 'لا يوجد وصول')}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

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
  };
  return iconMap[icon] || '📋';
}

interface SidebarProps {
  currentHubId?: string;
  userRoles?: string[];
  locale?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentHubId,
  userRoles = [],
  locale = 'en',
}) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [pinnedDashboards, setPinnedDashboards] = useState<string[]>([]);
  const [recentDashboards, setRecentDashboards] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterByAccess, setFilterByAccess] = useState<'all' | 'accessible' | 'restricted'>('all');

  const isRTL = locale === 'ar' || i18n.dir() === 'rtl';

  // Load pinned and recent dashboards from localStorage
  useEffect(() => {
    const storedPinned = localStorage.getItem('dashboard_pinned');
    const storedRecent = localStorage.getItem('dashboard_recent');

    if (storedPinned) {
      try {
        setPinnedDashboards(JSON.parse(storedPinned));
      } catch (e) {
        console.error('Failed to parse pinned dashboards:', e);
      }
    }

    if (storedRecent) {
      try {
        setRecentDashboards(JSON.parse(storedRecent));
      } catch (e) {
        console.error('Failed to parse recent dashboards:', e);
      }
    }
  }, []);

  // Check RBAC access for a dashboard
  const checkAccess = (hub: DashboardHub): { hasAccess: boolean; warning?: string } => {
    return checkDashboardAccess(hub.rbac_required, userRoles);
  };

  // Filter and sort dashboards
  const filteredDashboards = useMemo(() => {
    const dashboards = (iaMap.structure.dashboards || []) as DashboardHub[];

    let filtered = dashboards.filter((hub) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName =
          hub.name_en.toLowerCase().includes(query) ||
          hub.name_ar.includes(searchQuery);
        const matchesDescription =
          hub.description_en?.toLowerCase().includes(query) ||
          hub.description_ar?.includes(searchQuery);

        if (!matchesName && !matchesDescription) {
          return false;
        }
      }

      // Access filter
      const { hasAccess } = checkAccess(hub);
      if (filterByAccess === 'accessible' && !hasAccess) {
        return false;
      }
      if (filterByAccess === 'restricted' && hasAccess) {
        return false;
      }

      return true;
    });

    // Sort: pinned first, then recent, then alphabetically
    filtered.sort((a, b) => {
      const aPinned = pinnedDashboards.includes(a.hub_id);
      const bPinned = pinnedDashboards.includes(b.hub_id);
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;

      const aRecent = recentDashboards.includes(a.hub_id);
      const bRecent = recentDashboards.includes(b.hub_id);
      if (aRecent && !bRecent) return -1;
      if (!aRecent && bRecent) return 1;

      const aName = isRTL ? a.name_ar : a.name_en;
      const bName = isRTL ? b.name_ar : b.name_en;
      return aName.localeCompare(bName, locale);
    });

    return filtered;
  }, [searchQuery, filterByAccess, pinnedDashboards, recentDashboards, userRoles, locale, isRTL]);

  // Group dashboards
  const pinnedHubs = filteredDashboards.filter((hub) => pinnedDashboards.includes(hub.hub_id));
  const recentHubs = filteredDashboards.filter(
    (hub) => recentDashboards.includes(hub.hub_id) && !pinnedDashboards.includes(hub.hub_id),
  );
  const otherHubs = filteredDashboards.filter(
    (hub) => !pinnedDashboards.includes(hub.hub_id) && !recentDashboards.includes(hub.hub_id),
  );

  const handlePinToggle = (hubId: string) => {
    setPinnedDashboards((prev) => {
      const newPinned = prev.includes(hubId)
        ? prev.filter((id) => id !== hubId)
        : [...prev, hubId];
      localStorage.setItem('dashboard_pinned', JSON.stringify(newPinned));
      return newPinned;
    });
  };

  const handleDashboardClick = (hubId: string) => {
    // Update recent dashboards
    setRecentDashboards((prev) => {
      const newRecent = [hubId, ...prev.filter((id) => id !== hubId)].slice(0, 10);
      localStorage.setItem('dashboard_recent', JSON.stringify(newRecent));
      return newRecent;
    });

    // Navigate to dashboard
    router.push(`/dashboards/${hubId}`);
  };

  return (
    <div className="h-full flex flex-col bg-gray-50" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {t('sidebar.dashboards', 'لوحات التحكم')}
        </h2>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            placeholder={t('sidebar.searchPlaceholder', 'بحث في اللوحات...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilterByAccess('all')}
            className={`
              px-3 py-1 text-sm rounded-lg transition-colors
              ${filterByAccess === 'all' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'}
            `}
          >
            {t('sidebar.all', 'الكل')}
          </button>
          <button
            onClick={() => setFilterByAccess('accessible')}
            className={`
              px-3 py-1 text-sm rounded-lg transition-colors
              ${filterByAccess === 'accessible' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'}
            `}
          >
            {t('sidebar.accessible', 'يمكن الوصول')}
          </button>
          <button
            onClick={() => setFilterByAccess('restricted')}
            className={`
              px-3 py-1 text-sm rounded-lg transition-colors
              ${filterByAccess === 'restricted' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'}
            `}
          >
            {t('sidebar.restricted', 'مقيد')}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Pinned Section */}
        {pinnedHubs.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              {t('sidebar.pinnedDashboards', 'لوحات مثبتة')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pinnedHubs.map((hub) => {
                const { hasAccess, warning } = checkAccess(hub);
                return (
                  <DashboardHubCard
                    key={hub.hub_id}
                    hub={hub}
                    isPinned={true}
                    isRecent={false}
                    hasAccess={hasAccess}
                    accessWarning={warning}
                    onPinToggle={handlePinToggle}
                    onClick={handleDashboardClick}
                    locale={locale}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Recent Section */}
        {recentHubs.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                  clipRule="evenodd"
                />
              </svg>
              {t('sidebar.recentDashboards', 'لوحات حديثة')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentHubs.map((hub) => {
                const { hasAccess, warning } = checkAccess(hub);
                return (
                  <DashboardHubCard
                    key={hub.hub_id}
                    hub={hub}
                    isPinned={false}
                    isRecent={true}
                    hasAccess={hasAccess}
                    accessWarning={warning}
                    onPinToggle={handlePinToggle}
                    onClick={handleDashboardClick}
                    locale={locale}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* All Dashboards Section */}
        {otherHubs.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-4">
              {t('sidebar.allDashboards', 'جميع اللوحات')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {otherHubs.map((hub) => {
                const { hasAccess, warning } = checkAccess(hub);
                return (
                  <DashboardHubCard
                    key={hub.hub_id}
                    hub={hub}
                    isPinned={false}
                    isRecent={false}
                    hasAccess={hasAccess}
                    accessWarning={warning}
                    onPinToggle={handlePinToggle}
                    onClick={handleDashboardClick}
                    locale={locale}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredDashboards.length === 0 && (
          <div className="text-center py-12">
            <svg
              className="w-16 h-16 text-gray-400 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-gray-500">{t('sidebar.noDashboards', 'لا توجد لوحات متاحة')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;

