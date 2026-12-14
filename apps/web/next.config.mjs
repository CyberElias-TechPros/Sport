/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    '@sporteefied/types',
    '@sporteefied/api-client',
    '@sporteefied/design-tokens',
    '@sporteefied/business-logic',
    '@sporteefied/validation',
  ],
  experimental: {
    serverComponentsExternalPackages: ['pg'],
  },
};

export default nextConfig;
