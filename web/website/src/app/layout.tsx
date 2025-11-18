import { defaultLocale } from '../i18n/request';
import './globals.css';

export const metadata = {
  title: 'BThwani Platform - Digital Services Platform',
  description:
    'BThwani Platform - Comprehensive digital services platform for delivery, shopping, marketplace, and more in Yemen',
  keywords: ['BThwani', 'خدمات', 'Yemen', 'منصة', 'delivery', 'shopping', 'marketplace'],
  authors: [{ name: 'BThwani Team' }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={defaultLocale} dir={defaultLocale === 'ar' ? 'rtl' : 'ltr'}>
      <body>{children}</body>
    </html>
  );
}
