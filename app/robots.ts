import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          '/reservation/confirmation',
          '/ar/reservation/confirmation',
          '/en/reservation/confirmation',
        ],
      },
    ],
    sitemap: 'https://centrico.ma/sitemap.xml',
    host: 'https://centrico.ma',
  };
}
