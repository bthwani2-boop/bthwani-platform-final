'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ChevronDown } from 'lucide-react';

interface HeaderProps {
  locale?: 'ar' | 'en';
}

export const Header: React.FC<HeaderProps> = ({ locale = 'ar' }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isRTL = locale === 'ar';

  const navItems = isRTL
    ? [
        { label: 'الرئيسية', href: '/' },
        { label: 'للأفراد', href: '/users' },
        { label: 'للتجار', href: '/partners' },
        { label: 'للكباتن', href: '/captains' },
        { label: 'عن بثواني', href: '/about' },
        { label: 'تواصل معنا', href: '/contact' },
      ]
    : [
        { label: 'Home', href: '/' },
        { label: 'For Users', href: '/users' },
        { label: 'For Partners', href: '/partners' },
        { label: 'For Captains', href: '/captains' },
        { label: 'About', href: '/about' },
        { label: 'Contact', href: '/contact' },
      ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white shadow-lg' : 'bg-transparent'
      }`}
      dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container-custom">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">ب</span>
            </div>
            <span className="text-xl font-bold text-primary-500">
              {isRTL ? 'بثواني' : 'BThwani'}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-gray-700 hover:text-primary-500 font-medium transition-colors">
                {item.label}
              </Link>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/download"
              className="btn-primary">
              {isRTL ? 'حمّل التطبيق' : 'Download App'}
            </Link>
            <button
              onClick={() => {/* Toggle locale */}}
              className="p-2 text-gray-600 hover:text-primary-500">
              {isRTL ? 'EN' : 'عربي'}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t animate-slide-down">
          <nav className="container-custom py-4 flex flex-col gap-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-gray-700 hover:text-primary-500 font-medium py-2"
                onClick={() => setIsMenuOpen(false)}>
                {item.label}
              </Link>
            ))}
            <Link
              href="/download"
              className="btn-primary text-center mt-4">
              {isRTL ? 'حمّل التطبيق' : 'Download App'}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;

