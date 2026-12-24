import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'radix-ui'],
    inlineCss: true,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
  async rewrites() {
    const backendOrigin = process.env.BACKEND_API_ORIGIN?.replace(/\/+$/, '');
    if (!backendOrigin) return [];
    return [
      {
        source: '/api/v1/:path*',
        destination: `${backendOrigin}/api/v1/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/roadmap/:week/:topic',
        destination: '/javascript/:topic',
        statusCode: 301,
      },
      {
        source: '/roadmap',
        destination: '/javascript',
        statusCode: 301,
      },
      {
        source: '/javascript/closures',
        destination: '/javascript/closures-lexical-env',
        statusCode: 301,
      },
      {
        source: '/javascript/event-loop',
        destination: '/javascript/event-loop-queues',
        statusCode: 301,
      },
      {
        source: '/javascript/promises',
        destination: '/javascript/callbacks-promises-async-await',
        statusCode: 301,
      },
      {
        source: '/javascript/prototypes',
        destination: '/javascript/object-creation-prototypes',
        statusCode: 301,
      },
      {
        source: '/javascript/hoisting',
        destination: '/javascript/hoisting-tdz',
        statusCode: 301,
      },
      {
        source: '/javascript/this',
        destination: '/javascript/getters-setters-this',
        statusCode: 301,
      },
      {
        source: '/javascript/declaration-and-assignment',
        destination: '/javascript/declaration-initialization-assignment',
        statusCode: 301,
      },
      {
        source: '/javascript/variables',
        destination: '/javascript/groups/js-variables',
        statusCode: 301,
      },
      {
        source: '/javascript/data-types',
        destination: '/javascript/groups/js-data-types',
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
