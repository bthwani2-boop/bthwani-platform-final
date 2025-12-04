'use client';

import React from 'react';
import { ShoppingBag, Store, Car, Wallet, Briefcase, Heart, Search, Users } from 'lucide-react';

interface ServicesSectionProps {
  locale?: 'ar' | 'en';
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ locale = 'ar' }) => {
  const isRTL = locale === 'ar';

  const content = isRTL
    ? {
        badge: '🎯 خدماتنا',
        title: 'كل ما تحتاجه في مكان واحد',
        description: 'منصة متكاملة توفر لك مجموعة واسعة من الخدمات المصممة خصيصاً للسوق اليمني.',
      }
    : {
        badge: '🎯 Our Services',
        title: 'Everything you need in one place',
        description: 'An integrated platform providing a wide range of services designed specifically for the Yemeni market.',
      };

  const services = isRTL
    ? [
        {
          icon: ShoppingBag,
          title: 'التسوق والتوصيل',
          description: 'اطلب من مطاعمك المفضلة أو من السوبرماركت واستلم طلبك بأسرع وقت.',
          color: 'bg-orange-500',
          lightColor: 'bg-orange-100',
          tag: '80%',
        },
        {
          icon: Store,
          title: 'السوق الإلكتروني',
          description: 'بيع واشتري أي شيء. سيارات، إلكترونيات، عقارات، وأكثر.',
          color: 'bg-blue-500',
          lightColor: 'bg-blue-100',
          tag: '80%',
        },
        {
          icon: Wallet,
          title: 'المحفظة الرقمية',
          description: 'ادفع بسهولة وتابع جميع معاملاتك المالية في مكان واحد.',
          color: 'bg-purple-500',
          lightColor: 'bg-purple-100',
          tag: '80%',
        },
        {
          icon: Car,
          title: 'تاكسي آمن',
          description: 'احجز رحلتك بأمان مع كباتن موثوقين وأسعار شفافة.',
          color: 'bg-green-500',
          lightColor: 'bg-green-100',
          tag: '15%',
        },
        {
          icon: Briefcase,
          title: 'فرص العمل',
          description: 'ابحث عن وظيفة أو وظّف الكفاءات المناسبة لعملك.',
          color: 'bg-cyan-500',
          lightColor: 'bg-cyan-100',
          tag: '15%',
        },
        {
          icon: Users,
          title: 'الحجز والوساطة',
          description: 'احجز خدمات متنوعة مع ضمان الجودة والأمان.',
          color: 'bg-pink-500',
          lightColor: 'bg-pink-100',
          tag: '15%',
        },
        {
          icon: Heart,
          title: 'التبرع بالدم',
          description: 'ساهم في إنقاذ حياة. تبرع بالدم أو اطلب متبرعين.',
          color: 'bg-red-500',
          lightColor: 'bg-red-100',
          tag: '5%',
        },
        {
          icon: Search,
          title: 'المفقودات',
          description: 'أبلغ عن مفقودات أو ساعد في إعادتها لأصحابها.',
          color: 'bg-amber-500',
          lightColor: 'bg-amber-100',
          tag: '5%',
        },
      ]
    : [
        {
          icon: ShoppingBag,
          title: 'Delivery & Shopping',
          description: 'Order from your favorite restaurants or supermarkets and receive your order quickly.',
          color: 'bg-orange-500',
          lightColor: 'bg-orange-100',
          tag: '80%',
        },
        {
          icon: Store,
          title: 'Marketplace',
          description: 'Buy and sell anything. Cars, electronics, real estate, and more.',
          color: 'bg-blue-500',
          lightColor: 'bg-blue-100',
          tag: '80%',
        },
        {
          icon: Wallet,
          title: 'Digital Wallet',
          description: 'Pay easily and track all your financial transactions in one place.',
          color: 'bg-purple-500',
          lightColor: 'bg-purple-100',
          tag: '80%',
        },
        {
          icon: Car,
          title: 'Safe Taxi',
          description: 'Book your ride safely with trusted captains and transparent prices.',
          color: 'bg-green-500',
          lightColor: 'bg-green-100',
          tag: '15%',
        },
        {
          icon: Briefcase,
          title: 'Job Opportunities',
          description: 'Find a job or hire the right talent for your business.',
          color: 'bg-cyan-500',
          lightColor: 'bg-cyan-100',
          tag: '15%',
        },
        {
          icon: Users,
          title: 'Booking & Mediation',
          description: 'Book various services with quality and safety guarantee.',
          color: 'bg-pink-500',
          lightColor: 'bg-pink-100',
          tag: '15%',
        },
        {
          icon: Heart,
          title: 'Blood Donation',
          description: 'Help save lives. Donate blood or find donors.',
          color: 'bg-red-500',
          lightColor: 'bg-red-100',
          tag: '5%',
        },
        {
          icon: Search,
          title: 'Lost & Found',
          description: 'Report lost items or help return them to their owners.',
          color: 'bg-amber-500',
          lightColor: 'bg-amber-100',
          tag: '5%',
        },
      ];

  return (
    <section className="section bg-white" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container-custom">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-primary-50 px-4 py-2 rounded-full mb-4">
            <span className="text-sm font-medium text-primary-600">{content.badge}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {content.title}
          </h2>
          <p className="text-lg text-gray-600">
            {content.description}
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <div
              key={index}
              className="card card-hover group relative overflow-hidden">
              {/* Tag */}
              <div className="absolute top-4 left-4">
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                  service.tag === '80%' ? 'bg-green-100 text-green-700' :
                  service.tag === '15%' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {service.tag}
                </span>
              </div>

              {/* Icon */}
              <div className={`w-14 h-14 ${service.lightColor} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <service.icon className={`w-7 h-7 ${service.color.replace('bg-', 'text-')}`} />
              </div>

              {/* Content */}
              <h3 className="text-lg font-bold text-gray-900 mb-2">{service.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{service.description}</p>

              {/* Hover Effect */}
              <div className={`absolute bottom-0 left-0 right-0 h-1 ${service.color} transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left`} />
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-6 mt-12 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-green-500 rounded-full" />
            <span className="text-gray-600">{isRTL ? '80% - خدمات أساسية' : '80% - Primary Services'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-blue-500 rounded-full" />
            <span className="text-gray-600">{isRTL ? '15% - خدمات إضافية' : '15% - Secondary Services'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-gray-400 rounded-full" />
            <span className="text-gray-600">{isRTL ? '5% - خدمات مجتمعية' : '5% - Community Services'}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;

