const createNextIntlPlugin = require('next-intl/plugin');

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Only use static export for production builds, not in dev mode
  // output: 'export', // Uncomment only for production static export
  trailingSlash: true,
  images: {
    unoptimized: true, // Required for static export (when enabled)
  },
  // i18n configuration will be handled by next-intl
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Security headers (only work in non-static mode)
  async headers() {
    // Only add headers if not in static export mode
    if (process.env.NEXT_PHASE === 'phase-production-build' && process.env.STATIC_EXPORT === 'true') {
      return [];
    }
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

module.exports = withNextIntl(nextConfig);

