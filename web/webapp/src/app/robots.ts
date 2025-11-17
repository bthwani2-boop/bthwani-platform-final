import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  // Controlled via VAR_WEBAPP_ROBOTS_INDEX runtime variable
  // Default: noindex
  const robotsIndex = process.env.NEXT_PUBLIC_WEBAPP_ROBOTS_INDEX || 'noindex';
  
  return {
    rules: [
      {
        userAgent: '*',
        disallow: robotsIndex === 'noindex' ? '/' : undefined,
        allow: robotsIndex === 'index' ? '/' : undefined,
      },
    ],
  };
}

