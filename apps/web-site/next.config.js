/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Enable static export for landing pages
  output: 'export',
  // Image optimization
  images: {
    unoptimized: true,
  },
  // i18n for Arabic/English
  i18n: undefined, // Handled by next-intl
};

module.exports = nextConfig;

