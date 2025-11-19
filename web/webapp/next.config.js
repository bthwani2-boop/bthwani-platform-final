const createNextIntlPlugin = require('next-intl/plugin');
const path = require('path');

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Selective SSR for entry/landing pages; remainder as hydrated SPA
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Disable Turbopack to use webpack instead (Turbopack has issues with monorepo)
  // turbopack: {
  //   root: path.resolve(__dirname),
  // },
  // PWA configuration
  // i18n configuration will be handled by next-intl
  // Security headers
  async headers() {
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
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
  // CORS configuration
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://api.bthwani.com/api/:path*',
      },
    ];
  },
};

module.exports = withNextIntl(nextConfig);
