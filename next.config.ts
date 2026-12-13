import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'radix-ui'],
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
