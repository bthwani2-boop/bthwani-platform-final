import { fetchClient } from '@bthwani/http-core';

'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface Incident {
  id: string;
  title: string;
  status: 'active' | 'resolved' | 'pending';
  createdAt: string;
}

interface IncidentBarProps {
  showActive?: boolean;
  showHistory?: boolean;
  onCreateIncident?: () => void;
  onViewIncidents?: () => void;
}

export const IncidentBar: React.FC<IncidentBarProps> = ({
  showActive = true,
  showHistory = true,
  onCreateIncident,
  onViewIncidents,
}) => {
  const { t, i18n } = useTranslation();
  const [activeCount, setActiveCount] = useState(0);
  const dir = i18n.dir();

  useEffect(() => {
    const fetchActiveIncidents = async () => {
      try {
        // TODO: Replace with actual API call
        const data = await fetchClient('/api/incidents?status=active');
        setActiveCount(data.count || 0);
      } catch (error) {
        console.error('Failed to fetch incidents:', error);
      }
    };

    fetchActiveIncidents();
    const interval = setInterval(fetchActiveIncidents, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="flex items-center gap-3 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.incident.title')}
    >
      {showActive && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">{t('bars.incident.active')}:</span>
          <span
            className={`px-2 py-0.5 text-xs font-semibold rounded ${
              activeCount > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}
          >
            {activeCount}
          </span>
        </div>
      )}
      <button
        onClick={onViewIncidents}
        className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
      >
        {t('bars.incident.view_all')}
      </button>
      <button
        onClick={onCreateIncident}
        className="px-3 py-1.5 text-sm text-white bg-primary rounded hover:bg-primary-dark"
      >
        {t('bars.incident.create')}
      </button>
    </div>
  );
};
