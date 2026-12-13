/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    '@sportified/types',
    '@sportified/api-client',
    '@sportified/design-tokens',
    '@sportified/business-logic',
    '@sportified/validation',
  ],
};

export default nextConfig;
