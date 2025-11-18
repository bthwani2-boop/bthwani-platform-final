'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useState } from 'react';
import Link from 'next/link';
import FAQ from '../../../../components/ui/FAQ';
import { validateJoinForm, ValidationError } from '../../../../lib/validation/form';
import { safeApiCall } from '../../../../lib/guards/api.guard';

export default function JoinCaptainPage() {
  const t = useTranslations('Join.captain');
  const tForm = useTranslations('Join.form');
  const tFaq = useTranslations('Join.faq');
  const locale = useLocale();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setValidationErrors([]);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      message: formData.get('message') as string,
    };

    // Guard: Validate form data
    const validation = validateJoinForm(data);
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      setIsSubmitting(false);
      setSubmitStatus('error');
      return;
    }

    // Guard: Safe API call
    const result = await safeApiCall(
      async () => {
        // TODO: Connect to API
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return { success: true };
      },
      (error) => {
        console.error('API Error:', error);
        setSubmitStatus('error');
      },
    );

    setIsSubmitting(false);
    setSubmitStatus(result.success ? 'success' : 'error');
  };

  const benefits = [
    {
      key: 'flexible',
      icon: '⏰',
    },
    {
      key: 'support',
      icon: '🛠️',
    },
    {
      key: 'safety',
      icon: '🛡️',
    },
    {
      key: 'payments',
      icon: '💰',
    },
  ];

  const requirements = [
    t('requirements.license'),
    t('requirements.vehicle'),
    t('requirements.id'),
    t('requirements.record'),
  ];

  const steps = [t('steps.step1'), t('steps.step2'), t('steps.step3'), t('steps.step4')];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - خفيف مع حدود بدلاً من خلفية كاملة */}
      <section className="border-b border-primary-medium py-20 md:py-28 bg-primary-soft">
        <div className="container mx-auto px-4 text-center">
          <div className="text-6xl mb-6">🚗</div>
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
              ? 'اكتشف المزايا التي تجعل العمل مع بثواني خياراً مثالياً'
              : 'Discover the benefits that make working with BThwani an ideal choice'}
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

        {/* Requirements & Steps - Side by Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          {/* Requirements */}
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

          {/* Steps */}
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

        {/* Form Section - 70-75% أبيض */}
        <section className="bg-white p-8 md:p-12 rounded-2xl shadow-medium max-w-3xl mx-auto mb-20 border border-gray-200">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-text-primary">
              {locale === 'ar' ? 'سجل الآن وابدأ رحلتك' : 'Sign Up Now and Start Your Journey'}
            </h2>
            <p className="text-text-muted">
              {locale === 'ar'
                ? 'املأ النموذج أدناه وسنتواصل معك قريباً'
                : 'Fill out the form below and we will contact you soon'}
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Guard: Validation Errors Display */}
            {validationErrors.length > 0 && (
              <div className="bg-error-light border-2 border-error text-error-dark px-6 py-4 rounded-xl">
                <div className="font-semibold mb-2">
                  {locale === 'ar'
                    ? 'يرجى تصحيح الأخطاء التالية:'
                    : 'Please correct the following errors:'}
                </div>
                <ul className="list-disc list-inside space-y-1">
                  {validationErrors.map((error, index) => (
                    <li key={index} className="text-sm">
                      {error.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-text-primary mb-2">
                {tForm('name')}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white ${
                  validationErrors.some((e) => e.field === 'name')
                    ? 'border-error focus:ring-error'
                    : 'border-gray-300'
                }`}
              />
              {validationErrors
                .filter((e) => e.field === 'name')
                .map((error, index) => (
                  <p key={index} className="mt-1 text-sm text-error">
                    {error.message}
                  </p>
                ))}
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
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white ${
                  validationErrors.some((e) => e.field === 'email')
                    ? 'border-error focus:ring-error'
                    : 'border-gray-300'
                }`}
              />
              {validationErrors
                .filter((e) => e.field === 'email')
                .map((error, index) => (
                  <p key={index} className="mt-1 text-sm text-error">
                    {error.message}
                  </p>
                ))}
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
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white ${
                  validationErrors.some((e) => e.field === 'phone')
                    ? 'border-error focus:ring-error'
                    : 'border-gray-300'
                }`}
              />
              {validationErrors
                .filter((e) => e.field === 'phone')
                .map((error, index) => (
                  <p key={index} className="mt-1 text-sm text-error">
                    {error.message}
                  </p>
                ))}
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
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-base focus:border-primary-base transition-all bg-white resize-none ${
                  validationErrors.some((e) => e.field === 'message')
                    ? 'border-error focus:ring-error'
                    : 'border-gray-300'
                }`}
              />
              {validationErrors
                .filter((e) => e.field === 'message')
                .map((error, index) => (
                  <p key={index} className="mt-1 text-sm text-error">
                    {error.message}
                  </p>
                ))}
            </div>

            {submitStatus === 'success' && (
              <div className="bg-success-light border-2 border-success text-success-dark px-6 py-4 rounded-xl">
                <div className="flex items-center">
                  <span className="text-xl mr-2">✓</span>
                  <span className="font-semibold">{tForm('success')}</span>
                </div>
              </div>
            )}

            {submitStatus === 'error' && validationErrors.length === 0 && (
              <div className="bg-error-light border-2 border-error text-error-dark px-6 py-4 rounded-xl">
                <div className="flex items-center">
                  <span className="text-xl mr-2">✕</span>
                  <span className="font-semibold">{tForm('error')}</span>
                </div>
              </div>
            )}

            {/* CTA Button - 10% Accent Orange */}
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
                question: tFaq('captain.q1'),
                answer: tFaq('captain.a1'),
              },
              {
                question: tFaq('captain.q2'),
                answer: tFaq('captain.a2'),
              },
              {
                question: tFaq('captain.q3'),
                answer: tFaq('captain.a3'),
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
