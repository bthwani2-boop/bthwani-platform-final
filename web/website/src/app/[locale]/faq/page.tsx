import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { FAQ } from '@/components/ui/FAQ';

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'faq' });

  return generateSEOMetadata(t('title'), t('description'), locale, '/faq');
}

export default async function FAQPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: 'faq' });

  // FAQ items from translations
  const faqItems = [
    {
      question: t('items.0.question'),
      answer: t('items.0.answer'),
    },
    {
      question: t('items.1.question'),
      answer: t('items.1.answer'),
    },
    {
      question: t('items.2.question'),
      answer: t('items.2.answer'),
    },
    {
      question: t('items.3.question'),
      answer: t('items.3.answer'),
    },
    {
      question: t('items.4.question'),
      answer: t('items.4.answer'),
    },
  ];

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">{t('title')}</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">{t('description')}</p>
        </div>

        {/* FAQ Component */}
        <FAQ items={faqItems} />
      </div>
    </div>
  );
}
