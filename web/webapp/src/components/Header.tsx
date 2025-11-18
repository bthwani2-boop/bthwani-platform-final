'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import Button from './ui/Button';
import Modal from './ui/Modal';

export default function Header() {
  const t = useTranslations('Header');
  const locale = useLocale();
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', () => {
      setIsScrolled(window.scrollY > 10);
    });
  }

  const handleLogout = () => {
    logout();
    router.push(`/${locale}/login`);
    setShowLogoutModal(false);
  };

  return (
    <>
      <header
        className={`bg-white shadow-soft border-b border-gray-200 sticky top-0 z-50 transition-all duration-300 ${
          isScrolled ? 'bg-white/95 backdrop-blur-sm shadow-medium' : ''
        }`}
      >
        <nav className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link
              href={`/${locale}`}
              className="text-2xl font-bold text-primary-base hover:text-primary-bold transition-colors"
            >
              BThwani
            </Link>

            <div className="flex items-center gap-6">
              <Link
                href={`/${locale}/dsh`}
                className="text-text-secondary hover:text-primary-base transition-colors font-medium"
              >
                {t('dsh')}
              </Link>
              {isAuthenticated && (
                <>
                  <Link
                    href={`/${locale}/orders`}
                    className="text-text-secondary hover:text-primary-base transition-colors font-medium"
                  >
                    {t('orders')}
                  </Link>
                  <Link
                    href={`/${locale}/profile`}
                    className="text-text-secondary hover:text-primary-base transition-colors font-medium"
                  >
                    {t('profile')}
                  </Link>
                  <button
                    onClick={() => setShowLogoutModal(true)}
                    className="text-text-secondary hover:text-primary-base transition-colors font-medium"
                  >
                    {t('logout')}
                  </button>
                </>
              )}
              {!isAuthenticated && (
                <Link
                  href={`/${locale}/login`}
                  className="text-text-secondary hover:text-primary-base transition-colors font-medium"
                >
                  {t('login')}
                </Link>
              )}
              <Link
                href={`/${locale === 'ar' ? 'en' : 'ar'}`}
                className="text-text-secondary hover:text-primary-base transition-colors font-medium"
              >
                {locale === 'ar' ? 'English' : 'العربية'}
              </Link>
            </div>
          </div>
        </nav>
      </header>

      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title={t('logoutConfirm')}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-text-secondary">{t('logoutMessage')}</p>
          <div className="flex gap-4 justify-end">
            <Button variant="outline" onClick={() => setShowLogoutModal(false)}>
              {t('cancel')}
            </Button>
            <Button variant="primary" onClick={handleLogout}>
              {t('logout')}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
