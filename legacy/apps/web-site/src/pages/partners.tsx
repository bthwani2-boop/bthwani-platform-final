import Head from 'next/head';
import Link from 'next/link';
import { Header, Footer } from '@/components';
import { Store, TrendingUp, Users, CreditCard, CheckCircle, ArrowLeft } from 'lucide-react';

export default function PartnersPage() {
  const locale = 'ar';
  const isRTL = locale === 'ar';

  const features = [
    {
      icon: Store,
      title: 'إدارة متجرك',
      description: 'أضف منتجاتك وأدر قوائمك بسهولة من لوحة تحكم واحدة',
      color: 'bg-blue-500',
    },
    {
      icon: TrendingUp,
      title: 'زيادة المبيعات',
      description: 'وصول لآلاف العملاء الجدد وزيادة مبيعاتك',
      color: 'bg-green-500',
    },
    {
      icon: Users,
      title: 'توصيل موثوق',
      description: 'شبكة كباتن محترفين يوصلون طلباتك بأمان',
      color: 'bg-orange-500',
    },
    {
      icon: CreditCard,
      title: 'تسويات سريعة',
      description: 'استلم أرباحك بشكل منتظم وشفاف',
      color: 'bg-purple-500',
    },
  ];

  const stats = [
    { value: '1000+', label: 'متجر شريك' },
    { value: '50K+', label: 'طلب يومي' },
    { value: '95%', label: 'رضا العملاء' },
    { value: '24/7', label: 'دعم فني' },
  ];

  const benefits = [
    'لوحة تحكم سهلة الاستخدام',
    'تقارير وإحصائيات مفصلة',
    'إدارة الطلبات في الوقت الفعلي',
    'عمولات تنافسية',
    'دعم تسويقي مجاني',
    'تدريب ودعم مستمر',
  ];

  return (
    <>
      <Head>
        <title>للتجار - بثواني</title>
        <meta name="description" content="انضم لشبكة تجار بثواني وزد مبيعاتك" />
      </Head>

      <Header locale={locale} />

      <main dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Hero */}
        <section className="pt-32 pb-20 gradient-hero">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md mb-6">
                <span className="text-2xl">🏪</span>
                <span className="font-medium text-gray-700">للتجار</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                وسّع نطاق عملك مع
                <span className="text-gradient"> بثواني</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                انضم لشبكة تجار بثواني واستفد من آلاف العملاء الجاهزين للشراء.
                نوفر لك كل ما تحتاجه لإدارة متجرك وزيادة مبيعاتك.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/partner-signup" className="btn-primary inline-flex items-center gap-2">
                  سجّل كتاجر
                  <ArrowLeft size={20} />
                </Link>
                <Link href="/contact" className="btn-outline">
                  تواصل معنا
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 bg-white border-b">
          <div className="container-custom">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <p className="text-3xl md:text-4xl font-bold text-primary-500">{stat.value}</p>
                  <p className="text-gray-600 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="section bg-white">
          <div className="container-custom">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              مميزات الانضمام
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

        {/* Benefits */}
        <section className="section bg-gray-50">
          <div className="container-custom">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="bg-white rounded-3xl p-8 shadow-xl">
                <div className="aspect-video bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center">
                  <span className="text-8xl">📊</span>
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  لماذا تختار بثواني؟
                </h2>
                <div className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="text-green-500 flex-shrink-0" size={24} />
                      <span className="text-gray-700">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section gradient-primary text-white text-center">
          <div className="container-custom">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              جاهز لزيادة مبيعاتك؟
            </h2>
            <p className="text-primary-100 mb-8 max-w-xl mx-auto">
              سجّل الآن وابدأ في استقبال الطلبات خلال 24 ساعة.
            </p>
            <Link href="/partner-signup" className="bg-white text-primary-500 px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
              سجّل كتاجر الآن
              <ArrowLeft size={20} />
            </Link>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </>
  );
}

