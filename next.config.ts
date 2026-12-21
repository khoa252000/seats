import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // In development Next.js prints request URLs and action arguments, which here would put
  // private links and emails in the terminal.
  logging: { serverFunctions: false, incomingRequests: { ignore: [/^\/my-spot\//] } },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
      {
        // This URL is the credential: keep it out of search engines and other sites' logs.
        // Not `no-referrer`, which makes browsers send `Origin: null` on plain form posts, and
        // Next.js then rejects the cancel action.
        source: '/my-spot/:token',
        headers: [
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
};

export default nextConfig;
