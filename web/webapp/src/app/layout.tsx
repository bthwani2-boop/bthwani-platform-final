import './globals.css';

export const metadata = {
  title: 'BThwani - Customer Web App',
  description: 'BThwani Platform - Customer Web Application',
  keywords: 'BThwani, delivery, shopping, marketplace, Yemen',
  robots: 'noindex, nofollow', // Controlled via VAR_WEBAPP_ROBOTS_INDEX
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Root layout contains html/body tags
  // Note: lang and dir will be set dynamically by next-intl middleware
  return (
    <html suppressHydrationWarning lang="ar" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={metadata.description} />
        <meta name="keywords" content={metadata.keywords} />
        <meta name="robots" content={metadata.robots} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

