/**
 * Utility functions for Website
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format date according to locale
 */
export function formatDate(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * Format currency (YER)
 */
export function formatCurrency(amount: number, locale: string = 'ar'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'YER',
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * Get canonical URL
 */
export function getCanonicalUrl(path: string, locale: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bthwani.com';
  return `${baseUrl}/${locale}${path}`;
}

