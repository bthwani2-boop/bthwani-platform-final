'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';

interface HeaderProps {
  onMenuClick: () => void;
  sidebarOpen: boolean;
  locale?: string;
  userRoles?: string[];
}

export const Header: React.FC<HeaderProps> = ({
  onMenuClick,
  sidebarOpen,
  locale = 'en',
  userRoles = [],
}) => {
  const { t, i18n } = useTranslation();
  const isRTL = locale === 'ar' || i18n.dir() === 'rtl';

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 shadow-sm z-10">
      {/* Left Section */}
      <div className="flex items-center gap-4">
        {/* Menu Toggle Button (Mobile) */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label={
            sidebarOpen
              ? t('header.closeMenu', 'إغلاق القائمة')
              : t('header.openMenu', 'فتح القائمة')
          }
        >
          <svg
            className="w-6 h-6 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {sidebarOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>

        {/* Logo/Brand */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">B</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 hidden sm:block">
            {t('header.brand', 'BThwani Platform')}
          </h1>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* User Roles Badge */}
        {userRoles.length > 0 && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
            <span className="text-xs text-gray-600">{t('header.roles', 'الأدوار')}:</span>
            <div className="flex gap-1">
              {userRoles.slice(0, 2).map((role) => (
                <span
                  key={role}
                  className="px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded"
                >
                  {role}
                </span>
              ))}
              {userRoles.length > 2 && (
                <span className="px-2 py-0.5 text-xs font-medium text-gray-600">
                  +{userRoles.length - 2}
                </span>
              )}
            </div>
          </div>
        )}

        {/* User Menu */}
        <button
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label={t('header.userMenu', 'قائمة المستخدم')}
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
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Header;
