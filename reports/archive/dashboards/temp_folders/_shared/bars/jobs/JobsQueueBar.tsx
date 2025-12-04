import { fetchClient } from '@bthwani/http-core';

'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface Job {
  id: string;
  name: string;
  status: 'active' | 'failed' | 'completed' | 'pending';
}

interface JobsQueueBarProps {
  showActive?: boolean;
  showFailed?: boolean;
  showCompleted?: boolean;
  onViewJobs?: () => void;
  onCancelJob?: (jobId: string) => Promise<void>;
}

export const JobsQueueBar: React.FC<JobsQueueBarProps> = ({
  showActive = true,
  showFailed = true,
  showCompleted = false,
  onViewJobs,
  onCancelJob,
}) => {
  const { t, i18n } = useTranslation();
  const [activeCount, setActiveCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);
  const dir = i18n.dir();

  useEffect(() => {
    const fetchJobCounts = async () => {
      try {
        // TODO: Replace with actual API call
        const data = await fetchClient('/api/jobs/counts');
        setActiveCount(data.active || 0);
        setFailedCount(data.failed || 0);
      } catch (error) {
        console.error('Failed to fetch job counts:', error);
      }
    };

    fetchJobCounts();
    const interval = setInterval(fetchJobCounts, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="flex items-center gap-3 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.jobs_queue.title')}
    >
      {showActive && activeCount > 0 && (
        <span className="px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 rounded">
          {activeCount} {t('bars.jobs_queue.active')}
        </span>
      )}
      {showFailed && failedCount > 0 && (
        <span className="px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-700 rounded">
          {failedCount} {t('bars.jobs_queue.failed')}
        </span>
      )}
      <button
        onClick={onViewJobs}
        className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
      >
        {t('bars.jobs_queue.view_all')}
      </button>
    </div>
  );
};
