'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useState } from 'react';
import Link from 'next/link';
import FAQ from '../../../../components/ui/FAQ';

export default function JoinEmployeePage() {
  const t = useTranslations('Join.employee');
  const tForm = useTranslations('Join.form');
  const tFaq = useTranslations('Join.faq');
  const locale = useLocale();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    // TODO: Connect to API
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setIsSubmitting(false);
    setSubmitStatus('success');
  };

  const benefits = [
    {
      key: 'culture',
      icon: '🌟',
    },
    {
      key: 'compensation',
      icon: '💼',
    },
    {
      key: 'development',
      icon: '📈',
    },
    {
      key: 'balance',
      icon: '⚖️',
    },
  ];

  const positions = [
    {
      key: 'development',
      icon: '💻',
    },
    {
      key: 'customer',
      icon: '🎧',
    },
    {
      key: 'marketing',
      icon: '📢',
    },
    {
      key: 'operations',
      icon: '📋',
    },
  ];

  const requirements = [
    t('requirements.passion'),
    t('requirements.communication'),
    t('requirements.teamwork'),
    t('requirements.quality'),
  ];

  const steps = [t('steps.step1'), t('steps.step2'), t('steps.step3'), t('steps.step4')];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - خفيف مع حدود */}
      <section className="border-b border-primary-medium py-20 md:py-28 bg-primary-soft">
        <div className="container mx-auto px-4 text-center">
          <div className="text-6xl mb-6">👔</div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-primary-bold">
            {t('title')}
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-text-secondary leading-relaxed">
            {t('subtitle')}
          </p>
          <p className="text-lg text-text-muted max-w-3xl mx-auto leading-relaxed">
            {t('description')}
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16 md:py-24">
        {/* Benefits Section - 70-75% أبيض */}
        <section className="mb-20">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-text-primary">
            {t('benefits.title')}
          </h2>
          <p className="text-center text-text-muted mb-12 max-w-2xl mx-auto">
            {locale === 'ar'
              ? 'اكتشف لماذا بثواني هو المكان المثالي لتطوير مسيرتك المهنية'
              : 'Discover why BThwani is the perfect place to develop your career'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit) => (
              <div
                key={benefit.key}
                className="bg-white p-8 rounded-2xl shadow-soft hover:shadow-medium transition-all duration-300 border border-gray-200 hover:border-primary-medium group"
              >
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">
                  {benefit.icon}
                </div>
                <h3 className="text-xl font-bold mb-3 text-text-primary group-hover:text-primary-base transition-colors">
                  {t(`benefits.${benefit.key}.title`)}
                </h3>
                <p className="text-text-secondary leading-relaxed">
                  {t(`benefits.${benefit.key}.description`)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Available Positions Section */}
        <section className="mb-20">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-text-primary">
            {t('positions.title')}
          </h2>
          <p className="text-center text-text-muted mb-12 max-w-2xl mx-auto">
            {locale === 'ar'
              ? 'استكشف الفرص المتاحة في مختلف المجالات'
              : 'Explore available opportunities in various fields'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {positions.map((position) => (
              <div
                key={position.key}
                className="bg-white p-8 rounded-2xl shadow-soft hover:shadow-medium transition-all duration-300 border border-gray-200 hover:border-primary-medium group cursor-pointer"
              >
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">
                  {position.icon}
                </div>
                <h3 className="text-xl font-bold mb-2 text-text-primary group-hover:text-primary-base transition-colors">
                  {t(`positions.${position.key}`)}
                </h3>
                <p className="text-sm text-text-muted group-hover:text-text-secondary transition-colors">
                  {locale === 'ar' ? 'انقر للمزيد من التفاصيل' : 'Click for more details'}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Requirements & Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          <section className="bg-white p-8 md:p-10 rounded-2xl shadow-soft border border-gray-200">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-primary-soft rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">✓</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-text-primary">
                {t('requirements.title')}
              </h2>
            </div>
            <ul className="space-y-4">
              {requirements.map((req, index) => (
                <li key={index} className="flex items-start group">
                  <span className="text-success mr-4 text-xl flex-shrink-0 mt-1">✓</span>
                  <span className="text-text-secondary leading-relaxed group-hover:text-text-primary transition-colors">
                    {req}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white p-8 md:p-10 rounded-2xl shadow-soft border border-gray-200">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-primary-soft rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">📋</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-text-primary">
                {t('steps.title')}
              </h2>
            </div>
            <ol className="space-y-5">
              {steps.map((step, index) => (
                <li key={index} className="flex items-start group">
                  <span className="bg-primary-base text-white rounded-xl w-10 h-10 flex items-center justify-center mr-4 flex-shrink-0 font-bold text-lg group-hover:scale-110 transition-transform shadow-soft">
                    {index + 1}
                  </span>
                  <span className="text-text-secondary pt-2 leading-relaxed group-hover:text-text-primary transition-colors">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Form Section */}
        <section className="bg-white p-8 md:p-12 rounded-2xl shadow-medium max-w-3xl mx-auto mb-20 border border-gray-200">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-text-primary">
              {locale === 'ar' ? 'قدم طلبك الآن' : 'Apply Now'}
            </h2>
            <p className="text-text-muted">
              {locale === 'ar'
                ? 'املأ النموذج أدناه وأرفق سيرتك الذاتية'
                : 'Fill out the form below and attach your CV'}
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-text-primary mb-2">
                {tForm('name')}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-text-primary mb-2">
                {tForm('email')}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-semibold text-text-primary mb-2">
                {tForm('phone')}
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="position"
                className="block text-sm font-semibold text-text-primary mb-2"
              >
                {locale === 'ar' ? 'الوظيفة المطلوبة' : 'Desired Position'}
              </label>
              <select
                id="position"
                name="position"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white"
              >
                <option value="">{locale === 'ar' ? 'اختر الوظيفة' : 'Select position'}</option>
                <option value="development">{t('positions.development')}</option>
                <option value="customer">{t('positions.customer')}</option>
                <option value="marketing">{t('positions.marketing')}</option>
                <option value="operations">{t('positions.operations')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="cv" className="block text-sm font-semibold text-text-primary mb-2">
                {locale === 'ar' ? 'السيرة الذاتية (PDF)' : 'CV (PDF)'}
              </label>
              <input
                type="file"
                id="cv"
                name="cv"
                accept=".pdf"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-soft file:text-primary-base hover:file:bg-primary-medium"
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="block text-sm font-semibold text-text-primary mb-2"
              >
                {tForm('message')}
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white resize-none"
                placeholder={
                  locale === 'ar'
                    ? 'أخبرنا عن نفسك وخبراتك...'
                    : 'Tell us about yourself and your experience...'
                }
              />
            </div>

            {submitStatus === 'success' && (
              <div className="bg-success-light border-2 border-success text-success-dark px-6 py-4 rounded-xl">
                <div className="flex items-center">
                  <span className="text-xl mr-2">✓</span>
                  <span className="font-semibold">{tForm('success')}</span>
                </div>
              </div>
            )}

            {submitStatus === 'error' && (
              <div className="bg-error-light border-2 border-error text-error-dark px-6 py-4 rounded-xl">
                <div className="flex items-center">
                  <span className="text-xl mr-2">✕</span>
                  <span className="font-semibold">{tForm('error')}</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-accent-base text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-accent-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-accent hover:shadow-medium transform hover:scale-[1.02]"
            >
              {isSubmitting ? tForm('submitting') : t('cta')}
            </button>
          </form>
        </section>

        {/* FAQ Section */}
        <section className="mb-16 max-w-4xl mx-auto">
          <FAQ
            title={tFaq('title')}
            items={[
              {
                question: tFaq('employee.q1'),
                answer: tFaq('employee.a1'),
              },
              {
                question: tFaq('employee.q2'),
                answer: tFaq('employee.a2'),
              },
              {
                question: tFaq('employee.q3'),
                answer: tFaq('employee.a3'),
              },
            ]}
          />
        </section>

        {/* Back Link */}
        <div className="text-center mt-12">
          <Link
            href={`/${locale}/join`}
            className="inline-flex items-center text-primary-medium hover:text-primary-base font-semibold text-lg transition-colors group"
          >
            <span className="mr-2 group-hover:-translate-x-1 transition-transform inline-block">
              {locale === 'ar' ? '←' : '←'}
            </span>
            <span>{locale === 'ar' ? 'العودة لصفحة الانضمام' : 'Back to Join Page'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
