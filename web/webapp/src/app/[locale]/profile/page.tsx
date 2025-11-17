'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import ProtectedRoute from '../../components/ProtectedRoute';
import { useAuth } from '../../hooks/useAuth';

export default function ProfilePage() {
  const t = useTranslations('Profile');
  const locale = useLocale();
  const { user } = useAuth();

  if (!user) {
    return null; // ProtectedRoute will handle redirect
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-gray-900">
          {t('title')}
        </h1>

        <div className="max-w-2xl">
        <Card>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('name')}
              </label>
              <p className="text-gray-900">{user.name || t('notSet')}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('phone')}
              </label>
              <p className="text-gray-900">{user.phone}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('email')}
              </label>
              <p className="text-gray-900">{user.email || t('notSet')}</p>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <Button variant="outline">
                {t('edit')}
              </Button>
            </div>
          </div>
        </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}

