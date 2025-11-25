'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import Header from './Header';

interface ShellProps {
  children: React.ReactNode;
  userRoles?: string[];
  locale?: string;
  currentHubId?: string;
}

export const Shell: React.FC<ShellProps> = ({
  children,
  userRoles = [],
  locale = 'en',
  currentHubId,
}) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const isRTL = locale === 'ar' || i18n.dir() === 'rtl';

  // Extract hub ID from pathname if not provided
  const hubIdFromPath = pathname?.split('/').pop() || currentHubId;

  // Toggle sidebar on mobile
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Toggle sidebar collapse on desktop
  const toggleSidebarCollapse = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  // Close sidebar on mobile when route changes
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, [pathname]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="h-screen flex flex-col overflow-hidden" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <Header
        onMenuClick={toggleSidebar}
        sidebarOpen={sidebarOpen}
        locale={locale}
        userRoles={userRoles}
      />

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`
            ${sidebarOpen ? 'translate-x-0' : isRTL ? 'translate-x-full' : '-translate-x-full'}
            lg:translate-x-0
            ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-80'}
            fixed lg:static
            inset-y-0 ${isRTL ? 'right-0 lg:right-auto' : 'left-0 lg:left-auto'}
            z-30
            transition-transform duration-300 ease-in-out
            bg-white ${isRTL ? 'border-l' : 'border-r'} border-gray-200
            shadow-lg lg:shadow-none
          `}
        >
          {!sidebarCollapsed && (
            <Sidebar currentHubId={hubIdFromPath} userRoles={userRoles} locale={locale} />
          )}
          {sidebarCollapsed && (
            <div className="h-full flex flex-col items-center py-4">
              <button
                onClick={toggleSidebarCollapse}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label={t('shell.expandSidebar', 'توسيع الشريط الجانبي')}
              >
                <svg
                  className="w-6 h-6 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={isRTL ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'}
                  />
                </svg>
              </button>
            </div>
          )}

          {/* Collapse Toggle Button (Desktop) */}
          {!sidebarCollapsed && (
            <button
              onClick={toggleSidebarCollapse}
              className={`
                hidden lg:flex
                absolute top-4 ${isRTL ? 'left-4' : 'right-4'}
                p-2 rounded-lg
                bg-white border border-gray-200
                shadow-md
                hover:bg-gray-50
                transition-colors
                z-40
              `}
              aria-label={t('shell.collapseSidebar', 'طي الشريط الجانبي')}
            >
              <svg
                className="w-4 h-4 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={isRTL ? 'M9 5l7 7-7 7' : 'M15 19l-7-7 7-7'}
                />
              </svg>
            </button>
          )}
        </aside>

        {/* Sidebar Overlay (Mobile) */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-20"
            onClick={toggleSidebar}
            aria-hidden="true"
          />
        )}

        {/* Main Content */}
        <main
          className={`
            flex-1 overflow-y-auto
            bg-gray-50
            transition-all duration-300
          `}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default Shell;
