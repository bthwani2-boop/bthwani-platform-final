import Head from 'next/head';
import { Header, Footer, HeroSection, ServicesSection, CTASection } from '@/components';

export default function Home() {
  const locale = 'ar'; // Default to Arabic

  return (
    <>
      <Head>
        <title>بثواني - كل ما تحتاجه بثواني</title>
        <meta name="description" content="منصة يمنية متكاملة للتوصيل والتسوق والخدمات المجتمعية" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:title" content="بثواني - كل ما تحتاجه بثواني" />
        <meta property="og:description" content="توصيل سريع، تسوق ذكي، خدمات مجتمعية، وأكثر" />
        <meta property="og:type" content="website" />
      </Head>

      <Header locale={locale} />
      
      <main>
        <HeroSection locale={locale} />
        <ServicesSection locale={locale} />
        <CTASection locale={locale} />
      </main>

      <Footer locale={locale} />
    </>
  );
}

