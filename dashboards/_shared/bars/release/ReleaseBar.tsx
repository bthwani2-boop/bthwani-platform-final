'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface ReleaseInfo {
  version: string;
  changelog?: string;
  releasedAt?: string;
}

interface ReleaseBarProps {
  showVersion?: boolean;
  showChangelog?: boolean;
  onViewRelease?: () => void;
  onCreateRelease?: () => void;
}

export const ReleaseBar: React.FC<ReleaseBarProps> = ({
  showVersion = true,
  showChangelog = true,
  onViewRelease,
  onCreateRelease,
}) => {
  const { t, i18n } = useTranslation();
  const [releaseInfo, setReleaseInfo] = useState<ReleaseInfo | null>(null);
  const dir = i18n.dir();

  useEffect(() => {
    const fetchReleaseInfo = async () => {
      try {
        // TODO: Replace with actual API call
        const response = await fetch('/api/releases/current');
        const data = await response.json();
        setReleaseInfo(data);
      } catch (error) {
        console.error('Failed to fetch release info:', error);
      }
    };

    fetchReleaseInfo();
  }, []);

  return (
    <div
      className="flex items-center gap-3 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.release.title')}
    >
      {showVersion && releaseInfo && (
        <span className="text-sm font-medium">
          {t('bars.release.version')}: {releaseInfo.version}
        </span>
      )}
      {showChangelog && releaseInfo?.changelog && (
        <button
          onClick={onViewRelease}
          className="text-sm text-primary hover:underline"
        >
          {t('bars.release.view_changelog')}
        </button>
      )}
      <button
        onClick={onCreateRelease}
        className="px-3 py-1.5 text-sm text-white bg-primary rounded hover:bg-primary-dark"
      >
        {t('bars.release.create')}
      </button>
    </div>
  );
};

