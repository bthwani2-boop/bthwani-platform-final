/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@bthwani/dashboards-shared'],
  experimental: {
    appDir: true,
  },
};

module.exports = nextConfig;

