/**
 * Root Layout - Production Ready
 */

import type { Metadata } from 'next';
// Temporarily disabled Google Fonts due to network issues
// import { Inter, Cairo } from 'next/font/google';
import './globals.css';

// const inter = Inter({
//   subsets: ['latin'],
//   variable: '--font-inter',
//   display: 'swap',
// });

// const cairo = Cairo({
//   subsets: ['arabic', 'latin'],
//   variable: '--font-cairo',
//   display: 'swap',
// });

export const metadata: Metadata = {
  title: 'BThwani Platform - Dashboards',
  description: 'Unified Dashboard Hub Grid System for BThwani Platform',
  robots: 'noindex, nofollow', // Protected dashboards
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className="font-sans antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}

