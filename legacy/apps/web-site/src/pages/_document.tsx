import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="ar" dir="rtl">
      <Head>
        <meta charSet="utf-8" />
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#0066CC" />
        <meta name="description" content="بثواني - منصة يمنية متكاملة للتوصيل والتسوق والخدمات" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

