'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';

export default function Footer() {
  const t = useTranslations('Footer');
  const locale = useLocale();

  return (
    <footer className="bg-primary-base text-white mt-auto">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          {/* Brand Section */}
          <div className="md:col-span-1">
            <h3 className="text-2xl font-bold mb-4">BThwani</h3>
            <p className="text-white/80 text-sm leading-relaxed">{t('description')}</p>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-bold mb-4 text-lg">{t('services')}</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href={`/${locale}/services/dsh`}
                  className="text-white/80 hover:text-white transition-colors inline-block"
                >
                  {t('dsh')}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/services/knz`}
                  className="text-white/80 hover:text-white transition-colors inline-block"
                >
                  {t('knz')}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/services/amn`}
                  className="text-white/80 hover:text-white transition-colors inline-block"
                >
                  {t('amn')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold mb-4 text-lg">{t('company')}</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href={`/${locale}/about`}
                  className="text-white/80 hover:text-white transition-colors inline-block"
                >
                  {t('about')}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/join`}
                  className="text-white/80 hover:text-white transition-colors inline-block"
                >
                  {locale === 'ar' ? 'انضم إلينا' : 'Join Us'}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/legal/terms`}
                  className="text-white/80 hover:text-white transition-colors inline-block"
                >
                  {t('terms')}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/legal/privacy`}
                  className="text-white/80 hover:text-white transition-colors inline-block"
                >
                  {t('privacy')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold mb-4 text-lg">{t('contact')}</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href={`/${locale}/support`}
                  className="text-white/80 hover:text-white transition-colors inline-block"
                >
                  {t('support')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/20 mt-12 pt-8 text-center">
          <p className="text-white/70 text-sm">
            &copy; {new Date().getFullYear()} BThwani. {t('rights')}
          </p>
        </div>
      </div>
    </footer>
  );
}
