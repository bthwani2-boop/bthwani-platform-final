'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

type ScopeType = 'region' | 'city' | 'service';

interface ScopeSwitchProps {
  scopes?: ScopeType[];
  defaultScope?: ScopeType;
  onScopeChange?: (scope: ScopeType) => void;
}

export const ScopeSwitch: React.FC<ScopeSwitchProps> = ({
  scopes = ['region', 'city', 'service'],
  defaultScope = 'service',
  onScopeChange,
}) => {
  const { t, i18n } = useTranslation();
  const [currentScope, setCurrentScope] = useState<ScopeType>(defaultScope);
  const dir = i18n.dir();

  const handleScopeChange = (scope: ScopeType) => {
    setCurrentScope(scope);
    onScopeChange?.(scope);
    // TODO: Emit telemetry event
  };

  const scopeLabels: Record<ScopeType, { ar: string; en: string }> = {
    region: { ar: 'المنطقة', en: 'Region' },
    city: { ar: 'المدينة', en: 'City' },
    service: { ar: 'الخدمة', en: 'Service' },
  };

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.nav.scope_switch.title')}
    >
      <span className="text-sm text-gray-600">{t('bars.nav.scope_switch.title')}:</span>
      <div className="flex gap-1">
        {scopes.map((scope) => (
          <button
            key={scope}
            onClick={() => handleScopeChange(scope)}
            className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
              currentScope === scope
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            aria-pressed={currentScope === scope}
          >
            {dir === 'rtl' ? scopeLabels[scope].ar : scopeLabels[scope].en}
          </button>
        ))}
      </div>
    </div>
  );
};

