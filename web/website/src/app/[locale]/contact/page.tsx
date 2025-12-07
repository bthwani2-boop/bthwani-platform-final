import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'contact' });

  return generateSEOMetadata(t('title'), t('description'), locale, '/contact');
}

export default async function ContactPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: 'contact' });

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">{t('title')}</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">{t('description')}</p>
        </div>

        {/* Contact Information */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-4">{t('info.title')}</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">{t('info.email.label')}</h3>
                <a
                  href={`mailto:${t('info.email.value')}`}
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {t('info.email.value')}
                </a>
              </div>
              <div>
                <h3 className="font-semibold mb-2">{t('info.phone.label')}</h3>
                <a
                  href={`tel:${t('info.phone.value')}`}
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {t('info.phone.value')}
                </a>
              </div>
              <div>
                <h3 className="font-semibold mb-2">{t('info.address.label')}</h3>
                <p className="text-gray-600 dark:text-gray-400">{t('info.address.value')}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-4">{t('hours.title')}</h2>
            <div className="space-y-2">
              <p className="text-gray-600 dark:text-gray-400">{t('hours.weekdays')}</p>
              <p className="text-gray-600 dark:text-gray-400">{t('hours.weekend')}</p>
            </div>
          </Card>
        </div>

        {/* Contact Form */}
        <Card className="p-8">
          <h2 className="text-2xl font-semibold mb-6">{t('form.title')}</h2>
          <form className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block mb-2 font-medium">
                  {t('form.name.label')}
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="email" className="block mb-2 font-medium">
                  {t('form.email.label')}
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label htmlFor="subject" className="block mb-2 font-medium">
                {t('form.subject.label')}
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                required
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="message" className="block mb-2 font-medium">
                {t('form.message.label')}
              </label>
              <textarea
                id="message"
                name="message"
                rows={6}
                required
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              />
            </div>
            <Button type="submit" className="w-full md:w-auto">
              {t('form.submit')}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
