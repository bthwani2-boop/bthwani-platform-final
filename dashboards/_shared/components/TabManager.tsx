'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Tab {
  id: string;
  label: string;
  labelAr?: string;
  href?: string;
  isPinned?: boolean;
  badge?: number;
}

interface TabManagerProps {
  tabs: Tab[];
  activeTabId?: string;
  onTabClick?: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
  onTabPin?: (tabId: string, pinned: boolean) => void;
  onTabReorder?: (tabs: Tab[]) => void;
}

export const TabManager: React.FC<TabManagerProps> = ({
  tabs,
  activeTabId,
  onTabClick,
  onTabClose,
  onTabPin,
  onTabReorder,
}) => {
  const { t, i18n } = useTranslation();
  const [draggedTab, setDraggedTab] = useState<string | null>(null);
  const dir = i18n.dir();

  const handleDragStart = (tabId: string) => {
    setDraggedTab(tabId);
  };

  const handleDragOver = (e: React.DragEvent, targetTabId: string) => {
    e.preventDefault();
    if (!draggedTab || draggedTab === targetTabId) return;

    const draggedIndex = tabs.findIndex((t) => t.id === draggedTab);
    const targetIndex = tabs.findIndex((t) => t.id === targetTabId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newTabs = [...tabs];
    const [removed] = newTabs.splice(draggedIndex, 1);
    newTabs.splice(targetIndex, 0, removed);

    onTabReorder?.(newTabs);
    setDraggedTab(null);
  };

  const handleDragEnd = () => {
    setDraggedTab(null);
  };

  const pinnedTabs = tabs.filter((t) => t.isPinned);
  const unpinnedTabs = tabs.filter((t) => !t.isPinned);

  return (
    <div className="flex items-center gap-1 overflow-x-auto" dir={dir} role="tablist">
      {pinnedTabs.map((tab) => {
        const label = dir === 'rtl' ? tab.labelAr || tab.label : tab.label;
        const isActive = tab.id === activeTabId;

        return (
          <div
            key={tab.id}
            draggable
            onDragStart={() => handleDragStart(tab.id)}
            onDragOver={(e) => handleDragOver(e, tab.id)}
            onDragEnd={handleDragEnd}
            className={`flex items-center gap-1 px-3 py-2 text-sm font-medium border-b-2 transition-colors cursor-move ${
              isActive
                ? 'border-primary text-primary bg-primary/5'
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
            }`}
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabClick?.(tab.id)}
          >
            <span>{label}</span>
            {tab.badge && (
              <span className="px-1.5 py-0.5 text-xs font-semibold bg-primary text-white rounded-full">
                {tab.badge}
              </span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTabPin?.(tab.id, false);
              }}
              className="ml-1 text-gray-400 hover:text-gray-600"
              aria-label={t('tab_manager.unpin')}
            >
              📌
            </button>
            {onTabClose && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onTabClose(tab.id);
                }}
                className="ml-1 text-gray-400 hover:text-gray-600"
                aria-label={t('tab_manager.close')}
              >
                ×
              </button>
            )}
          </div>
        );
      })}

      {unpinnedTabs.map((tab) => {
        const label = dir === 'rtl' ? tab.labelAr || tab.label : tab.label;
        const isActive = tab.id === activeTabId;

        return (
          <div
            key={tab.id}
            draggable
            onDragStart={() => handleDragStart(tab.id)}
            onDragOver={(e) => handleDragOver(e, tab.id)}
            onDragEnd={handleDragEnd}
            className={`flex items-center gap-1 px-3 py-2 text-sm font-medium border-b-2 transition-colors cursor-move ${
              isActive
                ? 'border-primary text-primary bg-primary/5'
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
            }`}
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabClick?.(tab.id)}
          >
            <span>{label}</span>
            {tab.badge && (
              <span className="px-1.5 py-0.5 text-xs font-semibold bg-primary text-white rounded-full">
                {tab.badge}
              </span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTabPin?.(tab.id, true);
              }}
              className="ml-1 text-gray-400 hover:text-gray-600"
              aria-label={t('tab_manager.pin')}
            >
              📌
            </button>
            {onTabClose && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onTabClose(tab.id);
                }}
                className="ml-1 text-gray-400 hover:text-gray-600"
                aria-label={t('tab_manager.close')}
              >
                ×
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

