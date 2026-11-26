import type { MetadataRoute } from 'next';

/**
 * robots.txt generation via Next.js Metadata Route.
 *
 * The public dashboard pages (/) are indexable — they contain real indicator
 * data that should be discoverable. The authenticated portal and administration
 * areas must never appear in search results:
 *
 *   - /portal  — focal-point data entry workspace (requires login)
 *   - /admin   — administration panel (requires ADMIN role)
 *
 * This file generates /robots.txt automatically; no static file is needed.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://stisa2034.au.int';

  return {
    rules: [
      {
        // Allow crawlers to index the public dashboard.
        userAgent: '*',
        allow: '/',
        disallow: [
          '/portal',   // Authenticated data-entry workspace.
          '/admin',    // Administration panel.
          '/api/',     // Internal API routes should never be indexed.
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
