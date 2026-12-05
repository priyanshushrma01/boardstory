import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
  },
  poweredByHeader: false,
  // Local-dev database (DATABASE_URL=pglite:…) loads its WASM from disk; don't bundle it.
  serverExternalPackages: ['@electric-sql/pglite'],
};

export default nextConfig;
