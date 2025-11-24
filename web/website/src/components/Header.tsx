'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

export default function Header() {
  const t = useTranslations('Header');
  const locale = useLocale();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isMobileMenuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-sm shadow-medium border-b border-gray-200'
          : 'bg-white shadow-soft border-b border-gray-200'
      }`}
    >
      <nav
        className="container mx-auto px-4 py-4"
        aria-label={locale === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'}
      >
        <div className="flex justify-between items-center">
          <Link
            href={`/${locale}`}
            className="text-2xl font-bold text-primary-base hover:text-primary-bold transition-colors"
            aria-label={locale === 'ar' ? 'بثواني - الصفحة الرئيسية' : 'BThwani - Home'}
          >
            BThwani
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href={`/${locale}/services`}
              className="text-text-secondary hover:text-primary-base transition-colors font-medium"
              aria-label={t('services')}
            >
              {t('services')}
            </Link>
            <Link
              href={`/${locale}/blog`}
              className="text-text-secondary hover:text-primary-base transition-colors font-medium"
              aria-label={t('blog')}
            >
              {t('blog')}
            </Link>
            <Link
              href={`/${locale}/about`}
              className="text-text-secondary hover:text-primary-base transition-colors font-medium"
              aria-label={t('about')}
            >
              {t('about')}
            </Link>
            <Link
              href={`/${locale}/join`}
              className="text-text-secondary hover:text-primary-base transition-colors font-medium"
              aria-label={t('join')}
            >
              {t('join')}
            </Link>
            <Link
              href={`/${locale === 'ar' ? 'en' : 'ar'}`}
              className="text-text-secondary hover:text-primary-base transition-colors font-medium"
              aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
            >
              {locale === 'ar' ? 'English' : 'العربية'}
            </Link>
            <Link
              href="https://app.bthwani.com"
              className="bg-accent-base text-white px-6 py-2.5 rounded-xl hover:bg-accent-bold transition-all duration-300 font-semibold shadow-accent hover:shadow-medium transform hover:scale-105"
              onClick={() => {
                if (typeof window !== 'undefined' && 'plausible' in window) {
                  (
                    window as {
                      plausible: (
                        event: string,
                        options?: { props?: Record<string, string> },
                      ) => void;
                    }
                  ).plausible('cta_click', {
                    props: { cta: 'get_started', location: 'header' },
                  });
                }
              }}
            >
              {t('getStarted')}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-text-secondary hover:text-primary-base transition-colors rounded-lg hover:bg-gray-100"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={locale === 'ar' ? 'فتح القائمة' : 'Toggle menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {isMobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div
            id="mobile-menu"
            className="md:hidden mt-4 pb-4 border-t border-gray-200 animate-in slide-in-from-top"
          >
            <div className="flex flex-col gap-4 pt-4">
              <Link
                href={`/${locale}/services`}
                className="text-text-secondary hover:text-primary-base transition-colors font-medium py-2"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label={t('services')}
              >
                {t('services')}
              </Link>
              <Link
                href={`/${locale}/blog`}
                className="text-text-secondary hover:text-primary-base transition-colors font-medium py-2"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label={t('blog')}
              >
                {t('blog')}
              </Link>
              <Link
                href={`/${locale}/about`}
                className="text-text-secondary hover:text-primary-base transition-colors font-medium py-2"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label={t('about')}
              >
                {t('about')}
              </Link>
              <Link
                href={`/${locale}/join`}
                className="text-text-secondary hover:text-primary-base transition-colors font-medium py-2"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label={t('join')}
              >
                {t('join')}
              </Link>
              <Link
                href={`/${locale === 'ar' ? 'en' : 'ar'}`}
                className="text-text-secondary hover:text-primary-base transition-colors font-medium py-2"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
              >
                {locale === 'ar' ? 'English' : 'العربية'}
              </Link>
              <Link
                href="https://app.bthwani.com"
                className="bg-accent-base text-white px-6 py-3 rounded-xl hover:bg-accent-bold transition-all duration-300 font-semibold shadow-accent hover:shadow-medium text-center"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  if (typeof window !== 'undefined' && 'plausible' in window) {
                    (
                      window as {
                        plausible: (
                          event: string,
                          options?: { props?: Record<string, string> },
                        ) => void;
                      }
                    ).plausible('cta_click', {
                      props: { cta: 'get_started', location: 'header' },
                    });
                  }
                }}
              >
                {t('getStarted')}
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
