'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface FormToolbarProps {
  showSave?: boolean;
  showValidate?: boolean;
  showReset?: boolean;
  autosave?: boolean;
  onSave?: () => Promise<void>;
  onValidate?: () => Promise<boolean>;
  onReset?: () => void;
}

export const FormToolbar: React.FC<FormToolbarProps> = ({
  showSave = true,
  showValidate = true,
  showReset = true,
  autosave = true,
  onSave,
  onValidate,
  onReset,
}) => {
  const { t, i18n } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const dir = i18n.dir();

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (onSave) {
        await onSave();
      }
      // TODO: Emit telemetry event
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleValidate = async () => {
    setIsValidating(true);
    try {
      if (onValidate) {
        const isValid = await onValidate();
        // TODO: Show validation results
      }
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div
      className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg"
      dir={dir}
      role="toolbar"
      aria-label={t('bars.form.toolbar.title')}
    >
      {autosave && (
        <span className="text-xs text-gray-500">{t('bars.form.toolbar.autosave_enabled')}</span>
      )}
      {showValidate && (
        <button
          onClick={handleValidate}
          disabled={isValidating}
          className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50"
        >
          {isValidating ? t('bars.form.toolbar.validating') : t('bars.form.toolbar.validate')}
        </button>
      )}
      {showReset && (
        <button
          onClick={onReset}
          className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
        >
          {t('bars.form.toolbar.reset')}
        </button>
      )}
      {showSave && (
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-3 py-1.5 text-sm text-white bg-primary rounded hover:bg-primary-dark disabled:opacity-50"
        >
          {isSaving ? t('bars.form.toolbar.saving') : t('bars.form.toolbar.save')}
        </button>
      )}
    </div>
  );
};

