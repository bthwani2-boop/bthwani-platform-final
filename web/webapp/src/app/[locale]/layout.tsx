import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { locales } from '../../../i18n.config';
import Header from '../../components/Header';
import QueryProvider from '../../providers/QueryProvider';
import ErrorBoundary from '../../components/ErrorBoundary';
import { ToastProvider } from '../../components/ToastProvider';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // In Next.js 16, params is a Promise and must be awaited
  const { locale } = await params;
  
  // Validate locale
  if (!locales.includes(locale as any)) {
    notFound();
  }

  // Providing all messages to the client
  // In next-intl v4, getMessages() automatically uses the locale from the route context
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
          <QueryProvider>
            <ToastProvider>
              <ErrorBoundary>
                <div className="flex flex-col min-h-screen">
                  <Header />
                  <main className="flex-grow">
                    {children}
                  </main>
                </div>
              </ErrorBoundary>
            </ToastProvider>
          </QueryProvider>
          {/* Analytics - Plausible */}
          {process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL && (
            <Script
              defer
              data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
              src={process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL}
            />
          )}
          {/* Service Worker Registration */}
          {typeof window !== 'undefined' && 'serviceWorker' in navigator && (
            <Script id="sw-register" strategy="afterInteractive">
              {`
                if ('serviceWorker' in navigator) {
                  window.addEventListener('load', () => {
                    navigator.serviceWorker.register('/sw.js')
                      .then((registration) => {
                        console.log('SW registered:', registration);
                      })
                      .catch((error) => {
                        console.log('SW registration failed:', error);
                      });
                  });
                }
              `}
            </Script>
          )}
        </NextIntlClientProvider>
  );
}
