'use client';

import React from 'react';
import Link from 'next/link';

interface FooterProps {
  locale?: 'ar' | 'en';
}

export const Footer: React.FC<FooterProps> = ({ locale = 'ar' }) => {
  const isRTL = locale === 'ar';

  const content = isRTL
    ? {
        about: {
          title: 'عن بثواني',
          description: 'منصة يمنية متكاملة تجمع بين التوصيل والتسوق والخدمات المجتمعية.',
        },
        links: {
          title: 'روابط سريعة',
          items: [
            { label: 'الرئيسية', href: '/' },
            { label: 'للأفراد', href: '/users' },
            { label: 'للتجار', href: '/partners' },
            { label: 'للكباتن', href: '/captains' },
          ],
        },
        legal: {
          title: 'قانوني',
          items: [
            { label: 'سياسة الخصوصية', href: '/privacy' },
            { label: 'الشروط والأحكام', href: '/terms' },
            { label: 'الأسئلة الشائعة', href: '/faq' },
          ],
        },
        contact: {
          title: 'تواصل معنا',
          email: 'support@bthwani.com',
          phone: '+967 XXX XXX XXX',
        },
        copyright: '© 2025 بثواني. جميع الحقوق محفوظة.',
      }
    : {
        about: {
          title: 'About BThwani',
          description: 'An integrated Yemeni platform combining delivery, shopping, and community services.',
        },
        links: {
          title: 'Quick Links',
          items: [
            { label: 'Home', href: '/' },
            { label: 'For Users', href: '/users' },
            { label: 'For Partners', href: '/partners' },
            { label: 'For Captains', href: '/captains' },
          ],
        },
        legal: {
          title: 'Legal',
          items: [
            { label: 'Privacy Policy', href: '/privacy' },
            { label: 'Terms of Service', href: '/terms' },
            { label: 'FAQ', href: '/faq' },
          ],
        },
        contact: {
          title: 'Contact Us',
          email: 'support@bthwani.com',
          phone: '+967 XXX XXX XXX',
        },
        copyright: '© 2025 BThwani. All rights reserved.',
      };

  return (
    <footer className="bg-gray-900 text-white" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container-custom py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* About */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">ب</span>
              </div>
              <span className="text-xl font-bold">{isRTL ? 'بثواني' : 'BThwani'}</span>
            </div>
            <p className="text-gray-400 leading-relaxed">{content.about.description}</p>
            
            {/* Social Links */}
            <div className="flex gap-4 mt-6">
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
                <span>📱</span>
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
                <span>📘</span>
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
                <span>📸</span>
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
                <span>🐦</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4">{content.links.title}</h3>
            <ul className="space-y-3">
              {content.links.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-gray-400 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-lg font-bold mb-4">{content.legal.title}</h3>
            <ul className="space-y-3">
              {content.legal.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-gray-400 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-bold mb-4">{content.contact.title}</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-center gap-2">
                <span>📧</span>
                <a href={`mailto:${content.contact.email}`} className="hover:text-white">
                  {content.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <span>📞</span>
                <a href={`tel:${content.contact.phone}`} className="hover:text-white">
                  {content.contact.phone}
                </a>
              </li>
            </ul>

            {/* App Store Badges */}
            <div className="flex gap-3 mt-6">
              <a href="#" className="bg-gray-800 px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                <span className="text-xs text-gray-400">{isRTL ? 'حمّل من' : 'Get it on'}</span>
                <p className="font-semibold">App Store</p>
              </a>
              <a href="#" className="bg-gray-800 px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                <span className="text-xs text-gray-400">{isRTL ? 'حمّل من' : 'Get it on'}</span>
                <p className="font-semibold">Google Play</p>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-800">
        <div className="container-custom py-6 text-center text-gray-500">
          {content.copyright}
        </div>
      </div>
    </footer>
  );
};

export default Footer;

