/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // ESLint runs in a dedicated CI step — don't let it block next build
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Type errors are caught locally and in CI lint step, not during build
    ignoreBuildErrors: false,
  },
  images: {
    // Allow any remote hostname — covers all user-supplied image URLs
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  experimental: {
    serverComponentsExternalPackages: ['mongoose', 'sharp'],
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
