import { fetchClient } from '@bthwani/http-core';

'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface StepUpBarProps {
  action?: string;
  reason?: string;
  required?: boolean;
  sessionExpiryMin?: number;
  showTimer?: boolean;
  onVerify?: (token: string) => Promise<boolean>;
  onCancel?: () => void;
}

export const StepUpBar: React.FC<StepUpBarProps> = ({
  action = '',
  reason = '',
  required = true,
  sessionExpiryMin = 5,
  showTimer = true,
  onVerify,
  onCancel,
}) => {
  const { t, i18n } = useTranslation();
  const [token, setToken] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(sessionExpiryMin * 60);
  const [isVerified, setIsVerified] = useState(false);
  const dir = i18n.dir();

  useEffect(() => {
    if (isVerified && showTimer) {
      const interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsVerified(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isVerified, showTimer]);

  const handleVerify = async () => {
    if (!token.trim()) {
      setError(t('bars.sys.stepup.token_required'));
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      if (onVerify) {
        const success = await onVerify(token);
        if (success) {
          setIsVerified(true);
          setTimeRemaining(sessionExpiryMin * 60);
        } else {
          setError(t('bars.sys.stepup.verification_failed'));
        }
      } else {
        // Default API call
        const data = await fetchClient<{ valid?: boolean }>(
          '/api/auth/stepup/verify',
          {
          method: 'POST',
          body: JSON.stringify({ token, action, reason }),
          }
        );

        if (data.valid) {
          setIsVerified(true);
          setTimeRemaining(sessionExpiryMin * 60);
        } else {
          setError(t('bars.sys.stepup.verification_failed'));
        }
      }
    } catch (err) {
      setError(t('bars.sys.stepup.verification_error'));
    } finally {
      setIsVerifying(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isVerified && showTimer) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
        dir={dir}
        role="dialog"
        aria-label={t('bars.sys.stepup.title')}
      >
        <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="text-green-600 text-4xl mb-4">✓</div>
            <h3 className="text-lg font-semibold mb-2">{t('bars.sys.stepup.verified')}</h3>
            <p className="text-sm text-gray-600 mb-4">
              {t('bars.sys.stepup.session_expires_in')} {formatTime(timeRemaining)}
            </p>
            {onCancel && (
              <button
                onClick={onCancel}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
              >
                {t('bars.sys.stepup.close')}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!required) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      dir={dir}
      role="dialog"
      aria-label={t('bars.sys.stepup.title')}
      aria-modal="true"
    >
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        <h2 className="text-xl font-semibold mb-4">{t('bars.sys.stepup.title')}</h2>

        {reason && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-sm text-yellow-800">{reason}</p>
          </div>
        )}

        <div className="mb-4">
          <label htmlFor="stepup-token" className="block text-sm font-medium text-gray-700 mb-2">
            {t('bars.sys.stepup.enter_token')}
          </label>
          <input
            id="stepup-token"
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleVerify();
              }
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder={t('bars.sys.stepup.token_placeholder')}
            autoFocus
          />
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>

        <div className="flex gap-3 justify-end">
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              {t('bars.sys.stepup.cancel')}
            </button>
          )}
          <button
            onClick={handleVerify}
            disabled={isVerifying || !token.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isVerifying ? t('bars.sys.stepup.verifying') : t('bars.sys.stepup.verify')}
          </button>
        </div>
      </div>
    </div>
  );
};
