'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface PrivacyBarProps {
  showMaskStatus?: boolean;
  showExportPolicy?: boolean;
  showForSensitiveScreens?: boolean;
  messageAr?: string;
  messageEn?: string;
  onToggleMasking?: (enabled: boolean) => Promise<void>;
}

export const PrivacyBar: React.FC<PrivacyBarProps> = ({
  showMaskStatus = true,
  showExportPolicy = true,
  showForSensitiveScreens = true,
  messageAr = 'هذه الشاشة تحتوي على بيانات حساسة',
  messageEn = 'This screen contains sensitive data',
  onToggleMasking,
}) => {
  const { t, i18n } = useTranslation();
  const [isMasked, setIsMasked] = useState(true);
  const [isToggling, setIsToggling] = useState(false);
  const dir = i18n.dir();
  const message = dir === 'rtl' ? messageAr : messageEn;

  const handleToggle = async () => {
    setIsToggling(true);
    try {
      if (onToggleMasking) {
        await onToggleMasking(!isMasked);
      }
      setIsMasked(!isMasked);
      // TODO: Emit telemetry event
    } catch (error) {
      console.error('Failed to toggle masking:', error);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div
      className="flex items-center justify-between px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.privacy.title')}
    >
      <div className="flex items-center gap-3">
        <div className="text-yellow-600">⚠</div>
        {showForSensitiveScreens && <p className="text-sm text-yellow-800">{message}</p>}
        {showMaskStatus && (
          <span className={`text-sm font-medium ${isMasked ? 'text-green-700' : 'text-red-700'}`}>
            {isMasked ? t('bars.privacy.masked') : t('bars.privacy.unmasked')}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {showExportPolicy && (
          <span className="text-xs text-gray-600">{t('bars.privacy.export_policy')}</span>
        )}
        <button
          onClick={handleToggle}
          disabled={isToggling}
          className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
            isMasked
              ? 'bg-green-100 text-green-700 hover:bg-green-200'
              : 'bg-red-100 text-red-700 hover:bg-red-200'
          } disabled:opacity-50`}
        >
          {isMasked ? t('bars.privacy.unmask') : t('bars.privacy.mask')}
        </button>
      </div>
    </div>
  );
};

