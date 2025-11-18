import './globals.css';

export const metadata = {
  title: 'BThwani - Partner Portal',
  description: 'BThwani Platform - Partner Management Portal',
  keywords: 'BThwani, partner, dashboard, orders, bookings, finance',
  robots: 'noindex, nofollow', // Protected portal - no indexing
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning lang="ar" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={metadata.description} />
        <meta name="keywords" content={metadata.keywords} />
        <meta name="robots" content={metadata.robots} />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}



