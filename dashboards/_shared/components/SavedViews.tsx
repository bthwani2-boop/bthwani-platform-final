'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface SavedView {
  id: string;
  name: string;
  nameAr?: string;
  role: string;
  scope: string;
  filters: Record<string, unknown>;
  sort?: { field: string; direction: 'asc' | 'desc' };
  isDefault?: boolean;
  isShared?: boolean;
  createdAt: string;
}

interface SavedViewsProps {
  currentRole: string;
  currentScope: string;
  onLoadView: (view: SavedView) => void;
  onSaveView: (view: Omit<SavedView, 'id' | 'createdAt'>) => Promise<void>;
}

export const SavedViews: React.FC<SavedViewsProps> = ({
  currentRole,
  currentScope,
  onLoadView,
  onSaveView,
}) => {
  const { t, i18n } = useTranslation();
  const [views, setViews] = useState<SavedView[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newViewName, setNewViewName] = useState('');
  const dir = i18n.dir();

  useEffect(() => {
    const fetchViews = async () => {
      try {
        // TODO: Replace with actual API call
        const response = await fetch(
          `/api/saved-views?role=${currentRole}&scope=${currentScope}`,
        );
        const data = await response.json();
        setViews(data.views || []);
      } catch (error) {
        console.error('Failed to fetch saved views:', error);
      }
    };

    fetchViews();
  }, [currentRole, currentScope]);

  const handleSave = async () => {
    if (!newViewName.trim()) return;

    setIsSaving(true);
    try {
      const newView: Omit<SavedView, 'id' | 'createdAt'> = {
        name: newViewName,
        role: currentRole,
        scope: currentScope,
        filters: {}, // TODO: Get current filters from context
        isDefault: false,
        isShared: false,
      };

      await onSaveView(newView);
      setNewViewName('');
      setIsOpen(false);
      // Refresh views
    } catch (error) {
      console.error('Failed to save view:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetDefault = async (viewId: string) => {
    try {
      // TODO: Replace with actual API call
      await fetch(`/api/saved-views/${viewId}/set-default`, { method: 'POST' });
      setViews((prev) =>
        prev.map((v) => ({ ...v, isDefault: v.id === viewId })),
      );
    } catch (error) {
      console.error('Failed to set default view:', error);
    }
  };

  const filteredViews = views.filter(
    (v) => v.role === currentRole && (v.scope === currentScope || v.isShared),
  );

  return (
    <div className="relative" dir={dir}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-1.5 text-sm text-gray-700 bg-white border border-gray-200 rounded hover:bg-gray-50"
      >
        {t('saved_views.title')}
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 right-0 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-4 border-b border-gray-200">
            <input
              type="text"
              value={newViewName}
              onChange={(e) => setNewViewName(e.target.value)}
              placeholder={t('saved_views.save_current')}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSave();
                }
              }}
            />
            <button
              onClick={handleSave}
              disabled={isSaving || !newViewName.trim()}
              className="mt-2 w-full px-3 py-1.5 text-sm text-white bg-primary rounded hover:bg-primary-dark disabled:opacity-50"
            >
              {isSaving ? t('saved_views.saving') : t('saved_views.save')}
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {filteredViews.length === 0 ? (
              <div className="p-4 text-sm text-gray-500 text-center">
                {t('saved_views.no_views')}
              </div>
            ) : (
              filteredViews.map((view) => {
                const name = dir === 'rtl' ? view.nameAr || view.name : view.name;
                return (
                  <div
                    key={view.id}
                    className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      onLoadView(view);
                      setIsOpen(false);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-sm">{name}</div>
                      {view.isDefault && (
                        <span className="text-xs text-primary">★</span>
                      )}
                    </div>
                    {view.isShared && (
                      <div className="text-xs text-gray-500 mt-1">
                        {t('saved_views.shared')}
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSetDefault(view.id);
                      }}
                      className="mt-1 text-xs text-primary hover:underline"
                    >
                      {view.isDefault
                        ? t('saved_views.is_default')
                        : t('saved_views.set_default')}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

