'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface HelpBarProps {
  contextual?: boolean;
  showTooltips?: boolean;
  onHelpClick?: () => void;
}

export const HelpBar: React.FC<HelpBarProps> = ({
  contextual = true,
  showTooltips = true,
  onHelpClick,
}) => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dir = i18n.dir();

  const handleClick = () => {
    if (onHelpClick) {
      onHelpClick();
    } else {
      setIsOpen(!isOpen);
      // TODO: Open help panel or navigate to help page
    }
    // TODO: Emit telemetry event
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
        aria-label={t('bars.sys.help.title')}
        title={showTooltips ? t('bars.sys.help.title') : undefined}
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </button>

      {isOpen && contextual && (
        <div
          className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm"
          style={{
            [dir === 'rtl' ? 'left' : 'right']: '1rem',
            top: '4rem',
          }}
          dir={dir}
          role="dialog"
          aria-label={t('bars.sys.help.title')}
        >
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold">{t('bars.sys.help.title')}</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600"
              aria-label={t('bars.sys.help.close')}
            >
              ×
            </button>
          </div>
          <p className="text-sm text-gray-600">{t('bars.sys.help.contextual_help')}</p>
        </div>
      )}
    </>
  );
};

