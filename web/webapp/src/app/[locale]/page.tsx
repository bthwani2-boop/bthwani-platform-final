'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import {
  ShoppingCart,
  Package,
  User,
  Store,
  Search,
  Briefcase,
  Shield,
  Car,
  Droplet,
  Wallet,
  FileText,
} from 'lucide-react';

export default function HomePage() {
  const t = useTranslations('HomePage');
  const locale = useLocale();

  const services = [
    {
      id: 'dsh',
      href: `/${locale}/dsh`,
      icon: ShoppingCart,
      title: t('dsh'),
      description: t('dshDescription'),
      color: 'bg-blue-50 text-blue-600',
      hoverColor: 'hover:bg-blue-100',
    },
    {
      id: 'knz',
      href: `/${locale}/knz`,
      icon: Store,
      title: t('knz'),
      description: t('knzDescription'),
      color: 'bg-orange-50 text-orange-600',
      hoverColor: 'hover:bg-orange-100',
    },
    {
      id: 'mrf',
      href: `/${locale}/mrf`,
      icon: Search,
      title: t('mrf'),
      description: t('mrfDescription'),
      color: 'bg-amber-50 text-amber-600',
      hoverColor: 'hover:bg-amber-100',
    },
    {
      id: 'kwd',
      href: `/${locale}/kwd`,
      icon: Briefcase,
      title: t('kwd'),
      description: t('kwdDescription'),
      color: 'bg-indigo-50 text-indigo-600',
      hoverColor: 'hover:bg-indigo-100',
    },
    {
      id: 'arb',
      href: `/${locale}/arb`,
      icon: Shield,
      title: t('arb'),
      description: t('arbDescription'),
      color: 'bg-teal-50 text-teal-600',
      hoverColor: 'hover:bg-teal-100',
    },
    {
      id: 'esf',
      href: `/${locale}/esf`,
      icon: Droplet,
      title: t('esf'),
      description: t('esfDescription'),
      color: 'bg-red-50 text-red-600',
      hoverColor: 'hover:bg-red-100',
    },
    {
      id: 'amn',
      href: `/${locale}/amn`,
      icon: Car,
      title: t('amn'),
      description: t('amnDescription'),
      color: 'bg-cyan-50 text-cyan-600',
      hoverColor: 'hover:bg-cyan-100',
    },
    {
      id: 'snd',
      href: `/${locale}/snd`,
      icon: FileText,
      title: t('snd'),
      description: t('sndDescription'),
      color: 'bg-violet-50 text-violet-600',
      hoverColor: 'hover:bg-violet-100',
    },
    {
      id: 'wlt',
      href: `/${locale}/wlt`,
      icon: Wallet,
      title: t('wlt'),
      description: t('wltDescription'),
      color: 'bg-emerald-50 text-emerald-600',
      hoverColor: 'hover:bg-emerald-100',
    },
    {
      id: 'orders',
      href: `/${locale}/orders`,
      icon: Package,
      title: t('orders'),
      description: t('ordersDescription'),
      color: 'bg-green-50 text-green-600',
      hoverColor: 'hover:bg-green-100',
    },
    {
      id: 'profile',
      href: `/${locale}/profile`,
      icon: User,
      title: t('profile'),
      description: t('profileDescription'),
      color: 'bg-purple-50 text-purple-600',
      hoverColor: 'hover:bg-purple-100',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="mb-12">
        <h1 className="text-4xl font-bold mb-4 text-gray-900">{t('welcome')}</h1>
        <p className="text-lg text-gray-600 mb-8">{t('description')}</p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => {
          const IconComponent = service.icon;
          return (
            <Link
              key={service.id}
              href={service.href}
              className="group bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-primary/50 transform hover:-translate-y-1"
            >
              <div className="flex flex-col items-center text-center">
                <div
                  className={`w-16 h-16 rounded-full ${service.color} ${service.hoverColor} flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110`}
                >
                  <IconComponent className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-900 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                <p className="text-gray-600 text-sm">{service.description}</p>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
