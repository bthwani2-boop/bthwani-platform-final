import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales } from '../../i18n/request';
import { isValidLocale } from '../../lib/guards/locale.guard';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LocaleHtml from '../../components/LocaleHtml';
import Script from 'next/script';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  // Guard: Validate locale using locale guard
  if (!isValidLocale(locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // Guard: Safe get messages with error handling
  let messages;
  try {
    messages = await getMessages();
  } catch (error) {
    console.error(`Error loading messages for locale ${locale}:`, error);
    messages = {};
  }

  // Guard: Validate messages structure
  if (!messages || typeof messages !== 'object') {
    console.warn(`Invalid messages structure for locale ${locale}`);
    messages = {};
  }

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      <LocaleHtml />
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">{children}</main>
        <Footer />
      </div>
      {/* Analytics - Plausible */}
      {process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL && (
        <Script
          defer
          data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
          src={process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL}
        />
      )}
    </NextIntlClientProvider>
  );
}
