import Head from 'next/head';
import { Header, Footer } from '@/components';

export default function TermsPage() {
  const locale = 'ar';

  return (
    <>
      <Head>
        <title>الشروط والأحكام - بثواني</title>
        <meta name="description" content="الشروط والأحكام لاستخدام منصة بثواني" />
      </Head>

      <Header locale={locale} />

      <main className="pt-32 pb-20" dir="rtl">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-8">الشروط والأحكام</h1>
            <p className="text-gray-500 mb-8">آخر تحديث: يناير 2025</p>

            <div className="prose prose-lg max-w-none">
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">1. القبول بالشروط</h2>
                <p className="text-gray-600 leading-relaxed">
                  باستخدامك لمنصة بثواني، فإنك توافق على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق على أي من هذه الشروط، يرجى عدم استخدام المنصة.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">2. الخدمات</h2>
                <p className="text-gray-600 leading-relaxed">
                  توفر بثواني منصة تربط بين المستخدمين والتجار والكباتن لتقديم خدمات متنوعة تشمل:
                </p>
                <ul className="list-disc list-inside text-gray-600 space-y-2 mt-2">
                  <li>خدمات التوصيل والتسوق</li>
                  <li>السوق الإلكتروني</li>
                  <li>خدمات التاكسي</li>
                  <li>المحفظة الرقمية</li>
                  <li>خدمات مجتمعية أخرى</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">3. حساب المستخدم</h2>
                <ul className="list-disc list-inside text-gray-600 space-y-2">
                  <li>يجب أن يكون عمرك 18 سنة أو أكثر</li>
                  <li>أنت مسؤول عن الحفاظ على سرية حسابك</li>
                  <li>يجب تقديم معلومات دقيقة وصحيحة</li>
                  <li>يحق لنا تعليق أو إنهاء الحسابات المخالفة</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">4. الطلبات والدفع</h2>
                <ul className="list-disc list-inside text-gray-600 space-y-2">
                  <li>الأسعار المعروضة تشمل جميع الرسوم ما لم يُذكر غير ذلك</li>
                  <li>يتم تأكيد الطلب بعد الموافقة على الدفع</li>
                  <li>سياسة الإلغاء والاسترداد تختلف حسب نوع الخدمة</li>
                  <li>نحتفظ بحق رفض أي طلب</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">5. مسؤولية المستخدم</h2>
                <p className="text-gray-600 leading-relaxed">
                  يلتزم المستخدم بـ:
                </p>
                <ul className="list-disc list-inside text-gray-600 space-y-2 mt-2">
                  <li>استخدام المنصة بشكل قانوني وأخلاقي</li>
                  <li>عدم إساءة استخدام الخدمات</li>
                  <li>احترام حقوق الآخرين</li>
                  <li>الإبلاغ عن أي مشاكل أو مخالفات</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">6. حدود المسؤولية</h2>
                <p className="text-gray-600 leading-relaxed">
                  بثواني منصة وسيطة ولا تتحمل المسؤولية عن:
                </p>
                <ul className="list-disc list-inside text-gray-600 space-y-2 mt-2">
                  <li>جودة المنتجات من التجار</li>
                  <li>تأخر التوصيل لأسباب خارجة عن السيطرة</li>
                  <li>أي نزاعات بين المستخدمين</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">7. التعديلات</h2>
                <p className="text-gray-600 leading-relaxed">
                  نحتفظ بحق تعديل هذه الشروط في أي وقت. سيتم إخطارك بأي تغييرات جوهرية.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">8. التواصل</h2>
                <p className="text-gray-600 leading-relaxed">
                  لأي استفسارات، تواصل معنا عبر:
                  <br />
                  البريد الإلكتروني: legal@bthwani.com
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

