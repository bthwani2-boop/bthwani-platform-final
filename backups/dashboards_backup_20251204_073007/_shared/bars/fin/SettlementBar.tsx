'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchClient } from '@bthwani/http-core';

interface SettlementBarProps {
  showPending?: boolean;
  showApproved?: boolean;
  showRejected?: boolean;
  onViewSettlements?: () => void;
  onApproveSettlement?: (settlementId: string) => Promise<void>;
}

export const SettlementBar: React.FC<SettlementBarProps> = ({
  showPending = true,
  showApproved = true,
  showRejected = false,
  onViewSettlements,
  onApproveSettlement,
}) => {
  const { t, i18n } = useTranslation();
  const [pendingCount, setPendingCount] = useState(0);
  const dir = i18n.dir();

  useEffect(() => {
    const fetchPendingSettlements = async () => {
      try {
        // TODO: Replace with actual API call
        const data = await fetchClient<{ count?: number }>('/api/settlements?status=pending');
        setPendingCount(data.count || 0);
      } catch (error) {
        console.error('Failed to fetch settlements:', error);
      }
    };

    fetchPendingSettlements();
    const interval = setInterval(fetchPendingSettlements, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="flex items-center gap-3 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.fin.settlement.title')}
    >
      {showPending && pendingCount > 0 && (
        <span className="px-2 py-0.5 text-xs font-semibold bg-yellow-100 text-yellow-700 rounded">
          {pendingCount} {t('bars.fin.settlement.pending')}
        </span>
      )}
      <button
        onClick={onViewSettlements}
        className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
      >
        {t('bars.fin.settlement.view_all')}
      </button>
    </div>
  );
};
