import Head from 'next/head';
import { Header, Footer } from '@/components';

export default function PrivacyPage() {
  const locale = 'ar';

  return (
    <>
      <Head>
        <title>سياسة الخصوصية - بثواني</title>
        <meta name="description" content="سياسة الخصوصية لمنصة بثواني" />
      </Head>

      <Header locale={locale} />

      <main className="pt-32 pb-20" dir="rtl">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-8">سياسة الخصوصية</h1>
            <p className="text-gray-500 mb-8">آخر تحديث: يناير 2025</p>

            <div className="prose prose-lg max-w-none">
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">1. المقدمة</h2>
                <p className="text-gray-600 leading-relaxed">
                  نحن في بثواني نلتزم بحماية خصوصيتك. توضح هذه السياسة كيفية جمع واستخدام وحماية معلوماتك الشخصية عند استخدام منصتنا.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">2. المعلومات التي نجمعها</h2>
                <ul className="list-disc list-inside text-gray-600 space-y-2">
                  <li>معلومات التسجيل: الاسم، رقم الهاتف، البريد الإلكتروني</li>
                  <li>معلومات الموقع: لتوفير خدمات التوصيل</li>
                  <li>معلومات المعاملات: تفاصيل الطلبات والمدفوعات</li>
                  <li>معلومات الجهاز: نوع الجهاز، نظام التشغيل</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">3. كيف نستخدم معلوماتك</h2>
                <ul className="list-disc list-inside text-gray-600 space-y-2">
                  <li>توفير وتحسين خدماتنا</li>
                  <li>معالجة الطلبات والمدفوعات</li>
                  <li>التواصل معك بشأن طلباتك</li>
                  <li>إرسال التحديثات والعروض (بموافقتك)</li>
                  <li>ضمان أمان المنصة</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">4. مشاركة المعلومات</h2>
                <p className="text-gray-600 leading-relaxed">
                  لا نبيع معلوماتك الشخصية. قد نشارك معلومات محدودة مع:
                </p>
                <ul className="list-disc list-inside text-gray-600 space-y-2 mt-2">
                  <li>الكباتن لتوصيل طلباتك</li>
                  <li>التجار لتجهيز طلباتك</li>
                  <li>مزودي خدمات الدفع</li>
                  <li>السلطات القانونية عند الضرورة</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">5. أمان البيانات</h2>
                <p className="text-gray-600 leading-relaxed">
                  نستخدم تقنيات تشفير متقدمة لحماية بياناتك. نلتزم بأفضل الممارسات الأمنية لضمان سلامة معلوماتك.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">6. حقوقك</h2>
                <ul className="list-disc list-inside text-gray-600 space-y-2">
                  <li>الوصول إلى بياناتك الشخصية</li>
                  <li>تصحيح البيانات غير الدقيقة</li>
                  <li>حذف حسابك وبياناتك</li>
                  <li>إلغاء الاشتراك من الرسائل التسويقية</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">7. التواصل معنا</h2>
                <p className="text-gray-600 leading-relaxed">
                  لأي استفسارات حول سياسة الخصوصية، تواصل معنا عبر:
                  <br />
                  البريد الإلكتروني: privacy@bthwani.com
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer locale={locale} />
    </>
  );
}

