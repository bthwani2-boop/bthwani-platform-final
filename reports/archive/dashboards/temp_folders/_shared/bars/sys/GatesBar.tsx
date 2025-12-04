import { fetchClient } from '@bthwani/http-core';

'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface GateStatus {
  id: string;
  name: string;
  status: 'pass' | 'fail' | 'warning' | 'pending';
  lastRun?: string;
  threshold?: number;
  currentValue?: number;
}

interface GatesBarProps {
  gates?: string[];
  showFailures?: boolean;
  showThresholds?: boolean;
  showCurrentValues?: boolean;
}

export const GatesBar: React.FC<GatesBarProps> = ({
  gates = [
    'spectral',
    'semgrep',
    'gitleaks',
    'openapi_diff',
    'oas_validate',
    'opa',
    'playwright',
    'lighthouse',
  ],
  showFailures = true,
  showThresholds = true,
  showCurrentValues = true,
}) => {
  const { t, i18n } = useTranslation();
  const [gateStatuses, setGateStatuses] = useState<GateStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const dir = i18n.dir();

  useEffect(() => {
    const fetchGateStatuses = async () => {
      setIsLoading(true);
      try {
        // TODO: Replace with actual API call
        const data = await fetchClient('/api/guards/status');
        setGateStatuses(data.gates || []);
      } catch (error) {
        console.error('Failed to fetch gate statuses:', error);
        setGateStatuses([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGateStatuses();
    const interval = setInterval(fetchGateStatuses, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: GateStatus['status']) => {
    switch (status) {
      case 'pass':
        return 'bg-green-500';
      case 'fail':
        return 'bg-red-500';
      case 'warning':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: GateStatus['status']) => {
    switch (status) {
      case 'pass':
        return '✓';
      case 'fail':
        return '✗';
      case 'warning':
        return '⚠';
      default:
        return '○';
    }
  };

  if (isLoading) {
    return (
      <div
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm"
        dir={dir}
        role="toolbar"
        aria-label={t('bars.sys.gates.title')}
      >
        <div className="animate-pulse flex gap-2">
          <div className="w-4 h-4 bg-gray-200 rounded"></div>
          <div className="w-20 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const failedGates = gateStatuses.filter((g) => g.status === 'fail');
  const hasFailures = failedGates.length > 0;

  return (
    <div
      className={`flex items-center gap-3 px-4 py-2 bg-white border rounded-lg shadow-sm ${
        hasFailures ? 'border-red-300' : 'border-gray-200'
      }`}
      dir={dir}
      role="toolbar"
      aria-label={t('bars.sys.gates.title')}
    >
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{t('bars.sys.gates.title')}</span>
        {hasFailures && (
          <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-semibold rounded">
            {failedGates.length}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {gates.map((gateId) => {
          const gate = gateStatuses.find((g) => g.id === gateId);
          const status = gate?.status || 'pending';
          return (
            <button
              key={gateId}
              className={`w-6 h-6 rounded-full ${getStatusColor(status)} text-white text-xs flex items-center justify-center hover:opacity-80 transition-opacity`}
              title={`${gateId}: ${status}`}
              aria-label={`${gateId} gate status: ${status}`}
            >
              {getStatusIcon(status)}
            </button>
          );
        })}
      </div>

      {showFailures && hasFailures && (
        <button
          className="text-sm text-red-600 hover:text-red-700 underline"
          onClick={() => {
            // TODO: Open guards panel
            console.log('Open guards panel');
          }}
        >
          {t('bars.sys.gates.view_report')}
        </button>
      )}
    </div>
  );
};
