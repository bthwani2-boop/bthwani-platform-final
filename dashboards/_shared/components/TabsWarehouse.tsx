import { fetchClient } from '@bthwani/http-core';

'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface TabCounter {
  tabId: string;
  count: number;
  lastUpdated: string;
}

interface TabsWarehouseProps {
  onTabRestore?: (tabId: string) => void;
}

export const TabsWarehouse: React.FC<TabsWarehouseProps> = ({ onTabRestore }) => {
  const { t, i18n } = useTranslation();
  const [counters, setCounters] = useState<TabCounter[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dir = i18n.dir();

  useEffect(() => {
    const fetchCounters = async () => {
      try {
        // TODO: Replace with actual API call
        const data = await fetchClient('/api/tabs/warehouse/counters');
        setCounters(data.counters || []);
      } catch (error) {
        console.error('Failed to fetch tab counters:', error);
      }
    };

    fetchCounters();
    const interval = setInterval(fetchCounters, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative" dir={dir}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-1.5 text-sm text-gray-700 bg-white border border-gray-200 rounded hover:bg-gray-50"
      >
        {t('tabs_warehouse.title')} ({counters.length})
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 right-0 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold">{t('tabs_warehouse.title')}</h3>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {counters.length === 0 ? (
              <div className="p-4 text-sm text-gray-500 text-center">
                {t('tabs_warehouse.no_tabs')}
              </div>
            ) : (
              counters.map((counter) => (
                <div
                  key={counter.tabId}
                  className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                  onClick={() => {
                    onTabRestore?.(counter.tabId);
                    setIsOpen(false);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-sm">{counter.tabId}</div>
                    <span className="px-2 py-0.5 text-xs font-semibold bg-primary text-white rounded-full">
                      {counter.count}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {t('tabs_warehouse.last_updated')}: {counter.lastUpdated}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
