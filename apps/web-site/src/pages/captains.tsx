import Head from 'next/head';
import Link from 'next/link';
import { Header, Footer } from '@/components';
import { Car, DollarSign, Clock, Shield, CheckCircle, ArrowLeft } from 'lucide-react';

export default function CaptainsPage() {
  const locale = 'ar';
  const isRTL = locale === 'ar';

  const features = [
    {
      icon: DollarSign,
      title: 'دخل ممتاز',
      description: 'اكسب دخلاً إضافياً أو اجعله عملك الرئيسي',
      color: 'bg-green-500',
    },
    {
      icon: Clock,
      title: 'مرونة في العمل',
      description: 'اعمل في الوقت الذي يناسبك وبالقدر الذي تريد',
      color: 'bg-blue-500',
    },
    {
      icon: Car,
      title: 'طلبات متنوعة',
      description: 'توصيل طلبات أو رحلات تاكسي - أنت تختار',
      color: 'bg-orange-500',
    },
    {
      icon: Shield,
      title: 'تأمين وحماية',
      description: 'تأمين شامل ودعم على مدار الساعة',
      color: 'bg-purple-500',
    },
  ];

  const earnings = [
    { type: 'توصيل طلبات', range: '500 - 1000 ر.ي / طلب' },
    { type: 'رحلات تاكسي', range: '1000 - 3000 ر.ي / رحلة' },
    { type: 'مكافآت إضافية', range: 'حتى 50,000 ر.ي / شهر' },
  ];

  const requirements = [
    'رخصة قيادة سارية',
    'سيارة أو دراجة نارية',
    'هاتف ذكي',
    'عمر 18 سنة فأكثر',
    'سجل جنائي نظيف',
  ];

  return (
    <>
      <Head>
        <title>للكباتن - بثواني</title>
        <meta name="description" content="انضم لفريق كباتن بثواني واكسب دخلاً إضافياً" />
      </Head>

      <Header locale={locale} />

      <main dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Hero */}
        <section className="pt-32 pb-20 gradient-hero">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md mb-6">
                <span className="text-2xl">🚗</span>
                <span className="font-medium text-gray-700">للكباتن</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                اكسب دخلاً إضافياً مع
                <span className="text-gradient"> بثواني</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                انضم لفريق كباتن بثواني واستفد من مرونة العمل ودخل ممتاز.
                أنت تحدد أوقات عملك ومقدار دخلك.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/captain-signup" className="btn-primary inline-flex items-center gap-2">
                  سجّل ككابتن
                  <ArrowLeft size={20} />
                </Link>
                <Link href="/contact" className="btn-outline">
                  تواصل معنا
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="section bg-white">
          <div className="container-custom">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              لماذا تصبح كابتن بثواني؟
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <div key={index} className="card card-hover text-center">
                  <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <feature.icon size={32} className="text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Earnings */}
        <section className="section bg-gray-50">
          <div className="container-custom">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  كم يمكنك أن تكسب؟
                </h2>
                <p className="text-gray-600 mb-8">
                  دخلك يعتمد على عدد الطلبات والرحلات التي تقوم بها. كلما عملت أكثر، كسبت أكثر!
                </p>
                <div className="space-y-4">
                  {earnings.map((item, index) => (
                    <div key={index} className="bg-white rounded-xl p-4 shadow-sm">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-gray-900">{item.type}</span>
                        <span className="text-green-600 font-bold">{item.range}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-3xl p-8 shadow-xl">
                <div className="aspect-square bg-gradient-to-br from-green-100 to-green-50 rounded-2xl flex items-center justify-center">
                  <span className="text-8xl">💰</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Requirements */}
        <section className="section bg-white">
          <div className="container-custom">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
                متطلبات التسجيل
              </h2>
              <div className="space-y-4">
                {requirements.map((req, index) => (
                  <div key={index} className="flex items-center gap-3 bg-gray-50 rounded-xl p-4">
                    <CheckCircle className="text-green-500 flex-shrink-0" size={24} />
                    <span className="text-gray-700">{req}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section gradient-primary text-white text-center">
          <div className="container-custom">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              جاهز للبدء؟
            </h2>
            <p className="text-primary-100 mb-8 max-w-xl mx-auto">
              سجّل الآن وابدأ في كسب المال خلال أيام قليلة.
            </p>
            <Link href="/captain-signup" className="bg-white text-primary-500 px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
              سجّل ككابتن الآن
              <ArrowLeft size={20} />
            </Link>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </>
  );
}

