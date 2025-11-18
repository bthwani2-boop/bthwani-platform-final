'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface LedgerBarProps {
  showBalance?: boolean;
  showTransactions?: boolean;
  showReconciliation?: boolean;
  onViewLedger?: () => void;
  onExportLedger?: () => Promise<void>;
}

export const LedgerBar: React.FC<LedgerBarProps> = ({
  showBalance = true,
  showTransactions = true,
  showReconciliation = true,
  onViewLedger,
  onExportLedger,
}) => {
  const { t, i18n } = useTranslation();
  const [isExporting, setIsExporting] = useState(false);
  const dir = i18n.dir();

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (onExportLedger) {
        await onExportLedger();
      } else {
        // TODO: Default export with step-up + dual-sign check
        console.log('Export ledger');
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="flex items-center gap-3 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.fin.ledger.title')}
    >
      <button
        onClick={onViewLedger}
        className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
      >
        {t('bars.fin.ledger.view')}
      </button>
      <button
        onClick={handleExport}
        disabled={isExporting}
        className="px-3 py-1.5 text-sm text-white bg-primary rounded hover:bg-primary-dark disabled:opacity-50"
      >
        {isExporting ? t('bars.fin.ledger.exporting') : t('bars.fin.ledger.export')}
      </button>
    </div>
  );
};

