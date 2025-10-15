import type { NextConfig } from 'next';

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value:
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com https://www.youtube-nocookie.com https://*.youtube.com https://*.ytimg.com https://*.google.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.ytimg.com https://i.ytimg.com https:; font-src 'self' data:; connect-src 'self' https://*.vercel-insights.com https://* http://*; frame-src https://www.youtube.com https://www.youtube-nocookie.com https://*.youtube.com; frame-ancestors 'self' https://vault.petra.app/;",
  },
  {
    key: 'X-Frame-Options',
    value: 'ALLOWALL',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

const nextConfig: NextConfig = {
  /* config options here */
  headers: async () => {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
