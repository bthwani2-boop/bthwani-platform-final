/**
 * Next.js Configuration - Production Ready
 * Dashboard Hub Grid Application
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  
  // TypeScript
  typescript: {
    ignoreBuildErrors: false,
  },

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
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
        ],
      },
    ];
  },

  // API rewrites
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL || 'https://api.bthwani.com'}/api/:path*`,
      },
    ];
  },

  // Redirects
  async redirects() {
    return [
      {
        source: '/dashboards',
        destination: '/ar/dashboards',
        permanent: false,
      },
    ];
  },

  // Turbopack configuration (Next.js 16 default)
  turbopack: {
    // Turbopack config if needed
  },

  // Webpack configuration (using webpack instead of Turbopack for external modules)
  webpack: (config, { isServer }) => {
    // Handle JSON imports
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
    };

    // Add node_modules resolution for external modules
    config.resolve.modules = [
      ...(config.resolve.modules || []),
      require('path').resolve(__dirname, 'node_modules'),
    ];

    return config;
  },

  // Output configuration
  output: 'standalone',
};

module.exports = nextConfig;

