'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface TableToolbarProps {
  showExport?: boolean;
  showFilter?: boolean;
  showSort?: boolean;
  onExport?: () => Promise<void>;
  onFilter?: () => void;
  onSort?: () => void;
}

export const TableToolbar: React.FC<TableToolbarProps> = ({
  showExport = true,
  showFilter = true,
  showSort = true,
  onExport,
  onFilter,
  onSort,
}) => {
  const { t, i18n } = useTranslation();
  const [isExporting, setIsExporting] = useState(false);
  const dir = i18n.dir();

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (onExport) {
        await onExport();
      } else {
        // TODO: Default export with step-up check
        console.log('Export table');
      }
      // TODO: Emit telemetry event
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.tbl.toolbar.title')}
    >
      {showFilter && (
        <button
          onClick={onFilter}
          className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
        >
          {t('bars.tbl.toolbar.filter')}
        </button>
      )}
      {showSort && (
        <button
          onClick={onSort}
          className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
        >
          {t('bars.tbl.toolbar.sort')}
        </button>
      )}
      {showExport && (
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="px-3 py-1.5 text-sm text-white bg-primary rounded hover:bg-primary-dark disabled:opacity-50"
        >
          {isExporting ? t('bars.tbl.toolbar.exporting') : t('bars.tbl.toolbar.export')}
        </button>
      )}
    </div>
  );
};

