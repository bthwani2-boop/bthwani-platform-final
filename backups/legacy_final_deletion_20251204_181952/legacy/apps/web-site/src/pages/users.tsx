import Head from 'next/head';
import Link from 'next/link';
import { Header, Footer } from '@/components';
import { ShoppingBag, Store, Wallet, Car, CheckCircle, ArrowLeft } from 'lucide-react';

export default function UsersPage() {
  const locale = 'ar';
  const isRTL = locale === 'ar';

  const features = [
    {
      icon: ShoppingBag,
      title: 'توصيل سريع',
      description: 'اطلب من أي مطعم أو متجر واستلم طلبك في دقائق',
      color: 'bg-orange-500',
    },
    {
      icon: Store,
      title: 'السوق الإلكتروني',
      description: 'بيع واشتري أي شيء بسهولة وأمان',
      color: 'bg-blue-500',
    },
    {
      icon: Wallet,
      title: 'محفظة رقمية',
      description: 'ادفع بسهولة وتابع جميع معاملاتك',
      color: 'bg-purple-500',
    },
    {
      icon: Car,
      title: 'تاكسي آمن',
      description: 'احجز رحلتك بأمان مع كباتن موثوقين',
      color: 'bg-green-500',
    },
  ];

  const benefits = [
    'تطبيق واحد لكل احتياجاتك',
    'واجهة عربية سهلة الاستخدام',
    'دعم فني على مدار الساعة',
    'أسعار شفافة بدون مفاجآت',
    'خصومات وعروض حصرية',
    'تتبع طلباتك لحظة بلحظة',
  ];

  return (
    <>
      <Head>
        <title>للأفراد - بثواني</title>
        <meta name="description" content="اكتشف كيف يمكن لبثواني تسهيل حياتك اليومية" />
      </Head>

      <Header locale={locale} />

      <main dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Hero */}
        <section className="pt-32 pb-20 gradient-hero">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md mb-6">
                <span className="text-2xl">👤</span>
                <span className="font-medium text-gray-700">للأفراد</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                كل ما تحتاجه في
                <span className="text-gradient"> تطبيق واحد</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                من التوصيل السريع إلى التسوق الذكي، بثواني يوفر لك كل ما تحتاجه لتسهيل حياتك اليومية.
              </p>
              <Link href="/download" className="btn-primary inline-flex items-center gap-2">
                حمّل التطبيق الآن
                <ArrowLeft size={20} />
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="section bg-white">
          <div className="container-custom">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              خدمات مصممة لك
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
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                  لماذا بثواني؟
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
              <div className="bg-white rounded-3xl p-8 shadow-xl">
                <div className="aspect-square bg-gradient-to-br from-primary-100 to-primary-50 rounded-2xl flex items-center justify-center">
                  <span className="text-8xl">📱</span>
                </div>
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
              حمّل التطبيق الآن وانضم لآلاف المستخدمين الذين يستخدمون بثواني يومياً.
            </p>
            <Link href="/download" className="bg-white text-primary-500 px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
              حمّل التطبيق مجاناً
              <ArrowLeft size={20} />
            </Link>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </>
  );
}

