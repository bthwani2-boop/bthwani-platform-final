'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Download, Apple, Play } from 'lucide-react';

interface CTASectionProps {
  locale?: 'ar' | 'en';
}

export const CTASection: React.FC<CTASectionProps> = ({ locale = 'ar' }) => {
  const isRTL = locale === 'ar';
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const content = isRTL
    ? {
        title: 'جاهز للبدء؟',
        subtitle: 'حمّل التطبيق الآن واستمتع بتجربة فريدة',
        description: 'انضم لآلاف المستخدمين الذين يستخدمون بثواني يومياً لتلبية احتياجاتهم.',
        cta: 'حمّل التطبيق مجاناً',
        appStore: 'App Store',
        playStore: 'Google Play',
        features: [
          '✓ تحميل مجاني',
          '✓ سهل الاستخدام',
          '✓ دعم عربي كامل',
          '✓ آمن وموثوق',
        ],
      }
    : {
        title: 'Ready to start?',
        subtitle: 'Download the app now and enjoy a unique experience',
        description: 'Join thousands of users who use BThwani daily to meet their needs.',
        cta: 'Download App Free',
        appStore: 'App Store',
        playStore: 'Google Play',
        features: [
          '✓ Free download',
          '✓ Easy to use',
          '✓ Full Arabic support',
          '✓ Safe and reliable',
        ],
      };

  return (
    <section className="section relative overflow-hidden" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Background */}
      <div className="absolute inset-0 gradient-primary" />
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary-400 rounded-full blur-3xl" />
      </div>

      <div className="container-custom relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-white">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              {content.title}
            </h2>
            <p className="text-xl text-primary-100 mb-2">
              {content.subtitle}
            </p>
            <p className="text-primary-200 mb-8 max-w-lg">
              {content.description}
            </p>

            {/* Features */}
            <div className="flex flex-wrap gap-4 mb-8">
              {content.features.map((feature, index) => (
                <span
                  key={index}
                  className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm">
                  {feature}
                </span>
              ))}
            </div>

            {/* Download Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="#"
                className="flex items-center gap-3 bg-white text-gray-900 px-6 py-4 rounded-xl hover:bg-gray-100 transition-colors">
                <Apple size={32} />
                <div className="text-start">
                  <p className="text-xs text-gray-500">{isRTL ? 'حمّل من' : 'Download on'}</p>
                  <p className="font-semibold">{content.appStore}</p>
                </div>
              </a>
              <a
                href="#"
                className="flex items-center gap-3 bg-white text-gray-900 px-6 py-4 rounded-xl hover:bg-gray-100 transition-colors">
                <Play size={32} />
                <div className="text-start">
                  <p className="text-xs text-gray-500">{isRTL ? 'متوفر على' : 'Get it on'}</p>
                  <p className="font-semibold">{content.playStore}</p>
                </div>
              </a>
            </div>
          </div>

          {/* QR Code & Phone */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              {/* QR Code Card */}
              <div className="bg-white rounded-3xl p-8 shadow-2xl">
                <div className="text-center mb-4">
                  <p className="font-semibold text-gray-900">
                    {isRTL ? 'امسح للتحميل' : 'Scan to Download'}
                  </p>
                </div>
                {/* QR Code Placeholder */}
                <div className="w-48 h-48 bg-gray-100 rounded-2xl flex items-center justify-center">
                  <div className="grid grid-cols-5 gap-1">
                    {Array.from({ length: 25 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-6 h-6 rounded ${
                          Math.random() > 0.5 ? 'bg-gray-900' : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex justify-center gap-4">
                  <Apple size={24} className="text-gray-400" />
                  <Play size={24} className="text-gray-400" />
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-secondary-400 rounded-2xl flex items-center justify-center shadow-lg">
                <Download size={28} className="text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;

