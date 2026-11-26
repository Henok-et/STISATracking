import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from 'next';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  // Prisma's engine files must not be bundled into the server output.
  serverExternalPackages: ['@prisma/client', '@prisma/adapter-pg', 'pg', 'bcryptjs'],

  experimental: {
    // Static generation runs one worker per CPU by default. Each worker opens
    // its own database connection pool, which can exhaust a small Postgres
    // instance during the build. Capping the workers keeps the connection
    // count predictable; raise it if your database can take the concurrency.
    cpus: 2,
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          // Content-Security-Policy is intentionally absent here.
          // src/proxy.ts generates a per-request nonce and attaches a
          // strict nonce-based CSP on every response. A static CSP in this
          // block cannot carry a nonce, so it would have to use unsafe-inline.
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            // Prevents Adobe Flash, PDF viewers and Silverlight from making
            // cross-domain requests using this site's credentials.
            // The middleware also sets this header; this entry covers static
            // assets (_next/static, images) that are excluded from the
            // middleware matcher.
            key: 'X-Permitted-Cross-Domain-Policies',
            value: 'none',
          },
        ],
      },
      {
        // Authenticated areas must never be cached by a shared proxy.
        source: '/:path(portal|admin)/:rest*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0' }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
