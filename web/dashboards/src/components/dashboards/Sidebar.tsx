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

    // Hide merged dashboards (they are now part of Platform Management Dashboard)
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

  const handlePinToggle = (hubId: string) => {
    setPinnedDashboards((prev) => {
      const newPinned = prev.includes(hubId) ? prev.filter((id) => id !== hubId) : [...prev, hubId];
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

      {/* Content - List View (Simplified) */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-1 p-2">
          {filteredDashboards.map((hub) => {
                const { hasAccess, warning } = checkAccess(hub);
            const isPinned = pinnedDashboards.includes(hub.hub_id);
            const isRecent = recentDashboards.includes(hub.hub_id) && !isPinned;
            const name = isRTL ? hub.name_ar : hub.name_en;
            const isActive = currentHubId === hub.hub_id;

                return (
              <button
                    key={hub.hub_id}
                onClick={() => hasAccess && handleDashboardClick(hub.hub_id)}
                disabled={!hasAccess}
                className={`
                  w-full text-right px-4 py-3 rounded-lg
                  transition-colors duration-200
                  flex items-center justify-between gap-3
                  ${isActive ? 'bg-primary text-white' : 'hover:bg-gray-100'}
                  ${!hasAccess ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
                {...(!hasAccess && { 'aria-disabled': true })}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-xl flex-shrink-0">{getIconEmoji(hub.icon)}</span>
                  <span className="font-medium truncate">{name}</span>
            </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {isPinned && (
                    <span className="text-xs">📌</span>
                  )}
                  {hasAccess ? (
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  ) : (
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  )}
            </div>
              </button>
                );
              })}
            </div>

        {/* Empty State */}
        {filteredDashboards.length === 0 && (
          <div className="text-center py-12 px-4">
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
