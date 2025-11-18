'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface WebHeadersBarProps {
  showCsp?: boolean;
  showHsts?: boolean;
  showSecurityHeaders?: boolean;
  onViewHeaders?: () => void;
  onEditHeaders?: () => void;
}

export const WebHeadersBar: React.FC<WebHeadersBarProps> = ({
  showCsp = true,
  showHsts = true,
  showSecurityHeaders = true,
  onViewHeaders,
  onEditHeaders,
}) => {
  const { t, i18n } = useTranslation();
  const dir = i18n.dir();

  return (
    <div
      className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.web.title')}
    >
      <button
        onClick={onViewHeaders}
        className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
      >
        {t('bars.web.view_headers')}
      </button>
      <button
        onClick={onEditHeaders}
        className="px-3 py-1.5 text-sm text-white bg-primary rounded hover:bg-primary-dark"
      >
        {t('bars.web.edit_headers')}
      </button>
    </div>
  );
};

