/**
 * SEO utilities for Website
 */

import { Metadata } from 'next';

/**
 * Generate metadata for pages
 */
export function generateMetadata(
  title: string,
  description: string,
  locale: string,
  path: string = '',
  image?: string,
): Metadata {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bthwani.com';
  const canonicalUrl = `${siteUrl}/${locale}${path}`;
  const ogImage = image || `${siteUrl}/og-image.jpg`;

  return {
    title: {
      default: title,
      template: '%s | BThwani Platform',
    },
    description,
    keywords: ['BThwani', 'Yemen', 'منصة بثواني', 'delivery', 'shopping', 'marketplace', 'services'],
    authors: [{ name: 'BThwani Team' }],
    creator: 'BThwani',
    publisher: 'BThwani',
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: `${siteUrl}/ar${path}`,
        en: `${siteUrl}/en${path}`,
      },
    },
    openGraph: {
      type: 'website',
      locale: locale === 'ar' ? 'ar_YE' : 'en_US',
      url: canonicalUrl,
      siteName: 'BThwani Platform',
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
      creator: '@bthwani',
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
    verification: {
      // Add verification codes when available
      // google: 'your-google-verification-code',
      // yandex: 'your-yandex-verification-code',
    },
  };
}

/**
 * Generate structured data (Schema.org)
 */
export function generateStructuredData(type: string, data: Record<string, unknown>) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    ...data,
  };
}

/**
 * Generate Organization schema
 */
export function generateOrganizationSchema(_locale: string) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bthwani.com';

  return generateStructuredData('Organization', {
    name: 'BThwani',
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    sameAs: [
      // Add social media links here when available
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      areaServed: 'YE',
      availableLanguage: ['ar', 'en'],
    },
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'YE',
    },
  });
}
