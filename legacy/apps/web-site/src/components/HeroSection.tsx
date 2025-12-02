'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Smartphone, ShoppingBag, Car, Wallet } from 'lucide-react';

interface HeroSectionProps {
  locale?: 'ar' | 'en';
}

export const HeroSection: React.FC<HeroSectionProps> = ({ locale = 'ar' }) => {
  const isRTL = locale === 'ar';
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const content = isRTL
    ? {
        badge: '🚀 منصة يمنية متكاملة',
        title: 'كل ما تحتاجه',
        titleHighlight: 'بثواني',
        description: 'توصيل سريع، تسوق ذكي، خدمات مجتمعية، وأكثر. كل ذلك في تطبيق واحد مصمم خصيصاً للسوق اليمني.',
        cta: 'حمّل التطبيق مجاناً',
        secondary: 'اكتشف المزيد',
        stats: [
          { value: '50K+', label: 'مستخدم نشط' },
          { value: '1000+', label: 'متجر شريك' },
          { value: '500+', label: 'كابتن' },
          { value: '100K+', label: 'طلب منجز' },
        ],
      }
    : {
        badge: '🚀 Integrated Yemeni Platform',
        title: 'Everything you need',
        titleHighlight: 'in seconds',
        description: 'Fast delivery, smart shopping, community services, and more. All in one app designed specifically for the Yemeni market.',
        cta: 'Download App Free',
        secondary: 'Learn More',
        stats: [
          { value: '50K+', label: 'Active Users' },
          { value: '1000+', label: 'Partner Stores' },
          { value: '500+', label: 'Captains' },
          { value: '100K+', label: 'Orders Completed' },
        ],
      };

  const services = [
    { icon: ShoppingBag, label: isRTL ? 'توصيل وتسوق' : 'Delivery & Shopping', color: 'bg-orange-500' },
    { icon: Smartphone, label: isRTL ? 'السوق الإلكتروني' : 'Marketplace', color: 'bg-blue-500' },
    { icon: Car, label: isRTL ? 'تاكسي آمن' : 'Safe Taxi', color: 'bg-green-500' },
    { icon: Wallet, label: isRTL ? 'محفظة رقمية' : 'Digital Wallet', color: 'bg-purple-500' },
  ];

  return (
    <section className="relative min-h-screen gradient-hero overflow-hidden" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 right-20 w-72 h-72 bg-primary-500 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-secondary-400 rounded-full blur-3xl" />
      </div>

      <div className="container-custom relative pt-32 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-center lg:text-start">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md mb-6 animate-fade-in">
              <span className="text-sm font-medium text-gray-700">{content.badge}</span>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 animate-slide-up">
              {content.title}
              <br />
              <span className="text-gradient">{content.titleHighlight}</span>
            </h1>

            {/* Description */}
            <p className="text-lg text-gray-600 mb-8 max-w-xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
              {content.description}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link href="/download" className="btn-primary flex items-center justify-center gap-2">
                {content.cta}
                <ArrowIcon size={20} />
              </Link>
              <Link href="/about" className="btn-outline flex items-center justify-center gap-2">
                {content.secondary}
              </Link>
            </div>

            {/* Services Pills */}
            <div className="flex flex-wrap gap-3 justify-center lg:justify-start mt-10 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              {services.map((service, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm hover:shadow-md transition-shadow">
                  <div className={`w-8 h-8 ${service.color} rounded-full flex items-center justify-center`}>
                    <service.icon size={16} className="text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{service.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Phone Mockup */}
          <div className="relative flex justify-center lg:justify-end animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <div className="relative">
              {/* Phone Frame */}
              <div className="w-72 h-[580px] bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
                <div className="w-full h-full bg-white rounded-[2.5rem] overflow-hidden relative">
                  {/* Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-900 rounded-b-2xl" />
                  
                  {/* Screen Content */}
                  <div className="pt-10 px-4">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
                        <span className="text-white font-bold">ب</span>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">{isRTL ? 'مرحباً' : 'Hello'}</p>
                        <p className="font-semibold text-gray-900">{isRTL ? 'أحمد' : 'Ahmed'}</p>
                      </div>
                    </div>

                    {/* Service Cards */}
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { icon: '🍕', label: isRTL ? 'مطاعم' : 'Restaurants', color: 'bg-orange-100' },
                        { icon: '🛒', label: isRTL ? 'سوبرماركت' : 'Grocery', color: 'bg-green-100' },
                        { icon: '🏪', label: isRTL ? 'السوق' : 'Market', color: 'bg-blue-100' },
                        { icon: '💳', label: isRTL ? 'المحفظة' : 'Wallet', color: 'bg-purple-100' },
                      ].map((item, i) => (
                        <div key={i} className={`${item.color} rounded-2xl p-4 text-center`}>
                          <span className="text-3xl">{item.icon}</span>
                          <p className="text-sm font-medium text-gray-700 mt-2">{item.label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Quick Reorder */}
                    <div className="mt-4 bg-primary-50 rounded-2xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                          <span className="text-2xl">⚡</span>
                        </div>
                        <div className="flex-1 text-right">
                          <p className="font-semibold text-gray-900">{isRTL ? 'طلب سريع' : 'Quick Order'}</p>
                          <p className="text-xs text-gray-500">{isRTL ? 'كرر آخر طلبك' : 'Repeat last order'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-xl p-4 animate-bounce-slow">
                <span className="text-2xl">🚀</span>
              </div>
              <div className="absolute top-1/3 -left-8 bg-white rounded-2xl shadow-xl p-3 animate-bounce-slow" style={{ animationDelay: '0.5s' }}>
                <div className="flex items-center gap-2">
                  <span className="text-green-500 text-xl">✓</span>
                  <span className="text-sm font-medium">{isRTL ? 'تم التوصيل' : 'Delivered'}</span>
                </div>
              </div>
              <div className="absolute bottom-20 -right-8 bg-white rounded-2xl shadow-xl p-3 animate-bounce-slow" style={{ animationDelay: '1s' }}>
                <div className="flex items-center gap-2">
                  <span className="text-xl">⭐</span>
                  <span className="text-sm font-medium">4.9</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 animate-slide-up" style={{ animationDelay: '0.5s' }}>
          {content.stats.map((stat, index) => (
            <div key={index} className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-primary-500">{stat.value}</p>
              <p className="text-gray-600 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

