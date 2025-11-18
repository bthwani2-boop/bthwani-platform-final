'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface RbacVisualizerBarProps {
  showRoles?: boolean;
  showPermissions?: boolean;
  onViewRbac?: () => void;
  onEditRbac?: () => void;
}

export const RbacVisualizerBar: React.FC<RbacVisualizerBarProps> = ({
  showRoles = true,
  showPermissions = true,
  onViewRbac,
  onEditRbac,
}) => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dir = i18n.dir();

  return (
    <div
      className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.rbac_visualizer.title')}
    >
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          onViewRbac?.();
        }}
        className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
      >
        {t('bars.rbac_visualizer.view')}
      </button>
      <button
        onClick={onEditRbac}
        className="px-3 py-1.5 text-sm text-white bg-primary rounded hover:bg-primary-dark"
      >
        {t('bars.rbac_visualizer.edit')}
      </button>
    </div>
  );
};

