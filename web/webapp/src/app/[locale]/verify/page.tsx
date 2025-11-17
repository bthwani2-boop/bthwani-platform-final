'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';
import apiClient from '../../lib/api/client';

export default function VerifyPage() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const router = useRouter();
  const { login } = useAuthStore();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const verificationCode = code.join('');

    try {
      // TODO: Replace with actual API endpoint
      const response = await apiClient.post('/auth/verify', {
        phone: new URLSearchParams(window.location.search).get('phone'),
        code: verificationCode,
      });
      
      // Store token and user
      login(response.data.token, response.data.user);
      
      // Redirect to home
      router.push(`/${locale}`);
    } catch (err: any) {
      setError(err.response?.data?.message || t('verifyError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-md mx-auto">
        <Card>
          <h1 className="text-3xl font-bold mb-6 text-center text-gray-900">
            {t('verify')}
          </h1>

          <p className="text-center text-gray-600 mb-8">
            {t('verifyDescription')}
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center gap-3">
              {code.map((digit, index) => (
                <input
                  key={index}
                  id={`code-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleCodeChange(index, e.target.value)}
                  required
                  className="w-12 h-12 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              ))}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full">
              {t('verify')}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            <button className="text-primary hover:underline">
              {t('resendCode')}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

