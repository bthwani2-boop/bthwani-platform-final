import { defaultLocale } from '../i18n/request';
import './globals.css';

export const metadata = {
  title: 'BThwani Platform',
  description: 'BThwani Platform - Marketing Website',
  keywords: 'BThwani, delivery, shopping, marketplace, Yemen',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={defaultLocale} dir={defaultLocale === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={metadata.description} />
        <meta name="keywords" content={metadata.keywords} />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}

