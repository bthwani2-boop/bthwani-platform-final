import { defaultLocale } from '../i18n/request';
import './globals.css';

export const metadata = {
  title: {
    default: 'BThwani Platform - Digital Services Platform',
    template: '%s | BThwani Platform',
  },
  description:
    'BThwani Platform - Comprehensive digital services platform for delivery, shopping, marketplace, and more in Yemen',
  keywords: ['BThwani', 'خدمات', 'Yemen', 'منصة', 'delivery', 'shopping', 'marketplace', 'services'],
  authors: [{ name: 'BThwani Team' }],
  creator: 'BThwani',
  publisher: 'BThwani',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://bthwani.com'),
  alternates: {
    canonical: '/',
    languages: {
      ar: '/ar',
      en: '/en',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'ar_YE',
    url: '/',
    siteName: 'BThwani Platform',
    title: 'BThwani Platform - Digital Services Platform',
    description:
      'BThwani Platform - Comprehensive digital services platform for delivery, shopping, marketplace, and more in Yemen',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'BThwani Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BThwani Platform - Digital Services Platform',
    description:
      'BThwani Platform - Comprehensive digital services platform for delivery, shopping, marketplace, and more in Yemen',
    images: ['/og-image.jpg'],
  },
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
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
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
