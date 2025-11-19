'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface FeatureFlag {
  id: string;
  name: string;
  enabled: boolean;
  category?: string;
  description?: string;
}

interface FeatureFlagsBarProps {
  showAll?: boolean;
  groupByCategory?: boolean;
  onToggle?: (flagId: string, enabled: boolean) => Promise<void>;
}

export const FeatureFlagsBar: React.FC<FeatureFlagsBarProps> = ({
  showAll = false,
  groupByCategory = true,
  onToggle,
}) => {
  const { t, i18n } = useTranslation();
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isToggling, setIsToggling] = useState<string | null>(null);
  const dir = i18n.dir();

  useEffect(() => {
    const fetchFlags = async () => {
      setIsLoading(true);
      try {
        // TODO: Replace with actual API call
        const response = await fetch('/api/feature-flags');
        const data = await response.json();
        setFlags(data.flags || []);
      } catch (error) {
        console.error('Failed to fetch feature flags:', error);
        setFlags([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFlags();
  }, []);

  const handleToggle = async (flag: FeatureFlag) => {
    setIsToggling(flag.id);
    try {
      if (onToggle) {
        await onToggle(flag.id, !flag.enabled);
      } else {
        // Default API call
        const response = await fetch(`/api/feature-flags/${flag.id}/toggle`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enabled: !flag.enabled }),
        });

        if (!response.ok) {
          throw new Error('Toggle failed');
        }
      }

      setFlags((prev) => prev.map((f) => (f.id === flag.id ? { ...f, enabled: !f.enabled } : f)));
      // TODO: Emit telemetry event
    } catch (error) {
      console.error('Failed to toggle flag:', error);
    } finally {
      setIsToggling(null);
    }
  };

  const groupedFlags = groupByCategory
    ? flags.reduce(
        (acc, flag) => {
          const category = flag.category || 'other';
          if (!acc[category]) {
            acc[category] = [];
          }
          acc[category].push(flag);
          return acc;
        },
        {} as Record<string, FeatureFlag[]>,
      )
    : { all: flags };

  if (isLoading) {
    return (
      <div
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg"
        dir={dir}
        role="toolbar"
        aria-label={t('bars.sys.feature_flags.title')}
      >
        <div className="animate-pulse w-20 h-4 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.sys.feature_flags.title')}
    >
      <span className="text-sm font-medium">{t('bars.sys.feature_flags.title')}</span>
      <div className="flex items-center gap-2">
        {Object.entries(groupedFlags)
          .slice(0, showAll ? undefined : 3)
          .map(([category, categoryFlags]) => (
            <div key={category} className="flex items-center gap-1">
              {categoryFlags.map((flag) => (
                <button
                  key={flag.id}
                  onClick={() => handleToggle(flag)}
                  disabled={isToggling === flag.id}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    flag.enabled
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  } disabled:opacity-50`}
                  title={flag.description || flag.name}
                  aria-label={`${flag.name}: ${flag.enabled ? 'enabled' : 'disabled'}`}
                >
                  {flag.name}
                </button>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
};
