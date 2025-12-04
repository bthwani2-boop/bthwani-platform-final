'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { User, Mail, Phone, MapPin, Edit } from 'lucide-react';

export default function ProfilePage() {
  const t = useTranslations('Profile');
  const locale = useLocale();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('title')}</h1>
          <p className="text-gray-600">{t('description')}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">{t('info.title')}</h2>
            <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-2">
              <Edit className="w-5 h-5" />
              {t('info.edit')}
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gray-100 rounded-lg">
                <User className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">{t('info.name')}</div>
                <div className="text-lg font-semibold text-gray-900">-</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-gray-100 rounded-lg">
                <Mail className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">{t('info.email')}</div>
                <div className="text-lg font-semibold text-gray-900">-</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-gray-100 rounded-lg">
                <Phone className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">{t('info.phone')}</div>
                <div className="text-lg font-semibold text-gray-900">-</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-gray-100 rounded-lg">
                <MapPin className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">{t('info.address')}</div>
                <div className="text-lg font-semibold text-gray-900">-</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

