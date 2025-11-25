import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import Link from 'next/link';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'blog' });

  return {
    title: t('meta.title'),
    description: t('meta.description'),
    keywords: t('meta.keywords'),
    openGraph: {
      title: t('meta.title'),
      description: t('meta.description'),
      type: 'website',
      locale: params.locale,
    },
  };
}

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
  slug: string;
}

// Mock blog posts data - in production, this would come from CMS/API
const blogPosts: BlogPost[] = [
  {
    id: '1',
    title: 'كيفية اختيار الكابتن المناسب لطلبك',
    excerpt: 'دليل شامل لاختيار الكابتن المناسب بناءً على تقييمات العملاء والخبرة',
    author: 'فريق بثواني',
    date: '2025-01-15',
    readTime: '5 دقائق',
    category: 'نصائح',
    slug: 'choosing-the-right-captain'
  },
  {
    id: '2',
    title: 'أسرار نجاح المتاجر في منصة بثواني',
    excerpt: 'تعرف على أفضل الممارسات لزيادة المبيعات وزيادة رضا العملاء',
    author: 'قسم الشركاء',
    date: '2025-01-10',
    readTime: '8 دقائق',
    category: 'أعمال',
    slug: 'store-success-secrets'
  },
  {
    id: '3',
    title: 'دليل السلامة في رحلات بثواني',
    excerpt: 'كل ما تحتاج معرفته عن إجراءات السلامة والأمان في رحلاتنا',
    author: 'قسم الأمان',
    date: '2025-01-05',
    readTime: '6 دقائق',
    category: 'سلامة',
    slug: 'safety-guide'
  }
];

export default async function BlogPage({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const t = await getTranslations({ locale: params.locale, namespace: 'blog' });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            {t('hero.title')}
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto">
            {t('hero.subtitle')}
          </p>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {t('latestPosts.title')}
            </h2>
            <p className="text-lg text-gray-600">
              {t('latestPosts.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {post.category}
                    </span>
                    <span className="text-sm text-gray-500">
                      {post.readTime}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-gray-900 mb-3 line-clamp-2">
                    <Link
                      href={`/${params.locale}/blog/${post.slug}`}
                      className="hover:text-blue-600 transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h3>

                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-medium">
                          {post.author.charAt(0)}
                        </span>
                      </div>
                      <span className="ml-3 text-sm text-gray-700">
                        {post.author}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {post.date}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Load More Button */}
          <div className="text-center mt-12">
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-200">
              {t('loadMore')}
            </button>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="bg-blue-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            {t('newsletter.title')}
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            {t('newsletter.subtitle')}
          </p>

          <div className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder={t('newsletter.placeholder')}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200">
              {t('newsletter.subscribe')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
