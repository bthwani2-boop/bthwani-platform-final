import Head from 'next/head';
import { useState } from 'react';
import { Header, Footer } from '@/components';
import { ChevronDown } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export default function FAQPage() {
  const locale = 'ar';
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'الكل' },
    { id: 'general', label: 'عام' },
    { id: 'orders', label: 'الطلبات' },
    { id: 'payment', label: 'الدفع' },
    { id: 'delivery', label: 'التوصيل' },
  ];

  const faqs: FAQItem[] = [
    {
      category: 'general',
      question: 'ما هو بثواني؟',
      answer: 'بثواني هي منصة يمنية متكاملة توفر خدمات التوصيل والتسوق والسوق الإلكتروني والتاكسي والعديد من الخدمات الأخرى في تطبيق واحد.',
    },
    {
      category: 'general',
      question: 'كيف أسجل في التطبيق؟',
      answer: 'حمّل التطبيق من App Store أو Google Play، ثم أدخل رقم هاتفك وستصلك رسالة تأكيد. بعد إدخال الرمز، يمكنك البدء في استخدام التطبيق فوراً.',
    },
    {
      category: 'orders',
      question: 'كيف أطلب من مطعم؟',
      answer: 'افتح التطبيق، اختر "مطاعم"، تصفح المطاعم المتاحة، اختر الأصناف التي تريدها، أضفها للسلة، ثم أكمل عملية الدفع.',
    },
    {
      category: 'orders',
      question: 'هل يمكنني إلغاء طلبي؟',
      answer: 'نعم، يمكنك إلغاء الطلب قبل أن يبدأ المتجر في تجهيزه. بعد بدء التجهيز، قد يتم تطبيق رسوم إلغاء.',
    },
    {
      category: 'payment',
      question: 'ما هي طرق الدفع المتاحة؟',
      answer: 'نوفر الدفع نقداً عند الاستلام، والدفع عبر المحفظة الرقمية. قريباً سنضيف طرق دفع إلكترونية أخرى.',
    },
    {
      category: 'payment',
      question: 'كيف أشحن محفظتي؟',
      answer: 'يمكنك شحن محفظتك عبر نقاط الشحن المعتمدة أو التحويل البنكي. تواصل مع الدعم للحصول على قائمة نقاط الشحن.',
    },
    {
      category: 'delivery',
      question: 'كم يستغرق التوصيل؟',
      answer: 'يعتمد وقت التوصيل على المسافة ونوع الطلب. عادةً ما يستغرق 20-45 دقيقة للطلبات العادية.',
    },
    {
      category: 'delivery',
      question: 'هل يمكنني تتبع طلبي؟',
      answer: 'نعم، يمكنك تتبع طلبك لحظة بلحظة من خلال التطبيق. ستظهر لك حالة الطلب وموقع الكابتن.',
    },
    {
      category: 'delivery',
      question: 'ماذا لو تأخر طلبي؟',
      answer: 'إذا تأخر طلبك عن الوقت المتوقع، تواصل معنا عبر الدعم وسنساعدك. قد تحصل على تعويض في بعض الحالات.',
    },
    {
      category: 'general',
      question: 'كيف أتواصل مع الدعم؟',
      answer: 'يمكنك التواصل معنا عبر الدردشة في التطبيق، أو عبر البريد الإلكتروني support@bthwani.com، أو عبر واتساب.',
    },
  ];

  const filteredFAQs = activeCategory === 'all' 
    ? faqs 
    : faqs.filter(faq => faq.category === activeCategory);

  return (
    <>
      <Head>
        <title>الأسئلة الشائعة - بثواني</title>
        <meta name="description" content="إجابات على الأسئلة الشائعة حول منصة بثواني" />
      </Head>

      <Header locale={locale} />

      <main className="pt-32 pb-20" dir="rtl">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">الأسئلة الشائعة</h1>
              <p className="text-lg text-gray-600">
                هل لديك سؤال؟ ابحث عن إجابتك هنا
              </p>
            </div>

            {/* Categories */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full font-medium transition-colors ${
                    activeCategory === cat.id
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>
                  {cat.label}
                </button>
              ))}
            </div>

            {/* FAQ List */}
            <div className="space-y-4">
              {filteredFAQs.map((faq, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <button
                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                    className="w-full px-6 py-4 text-right flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <span className="font-semibold text-gray-900">{faq.question}</span>
                    <ChevronDown
                      size={20}
                      className={`text-gray-500 transition-transform ${
                        openIndex === index ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openIndex === index && (
                    <div className="px-6 pb-4">
                      <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Contact CTA */}
            <div className="mt-12 text-center bg-primary-50 rounded-2xl p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                لم تجد إجابة لسؤالك؟
              </h2>
              <p className="text-gray-600 mb-4">
                تواصل معنا وسنساعدك
              </p>
              <a
                href="/contact"
                className="btn-primary inline-block">
                تواصل معنا
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer locale={locale} />
    </>
  );
}

