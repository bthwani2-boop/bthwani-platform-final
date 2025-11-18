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
): Metadata {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bthwani.com';
  const canonicalUrl = `${siteUrl}/${locale}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: `${siteUrl}/ar${path}`,
        en: `${siteUrl}/en${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'BThwani Platform',
      locale: locale === 'ar' ? 'ar_YE' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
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
