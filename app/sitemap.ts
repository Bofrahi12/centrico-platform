import type { MetadataRoute } from 'next';
import { getProperties, listUnits } from '@/components/server-data';
import { LANGS, languageAlternates, localeUrl } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

/** Every public page in FR (unprefixed) + AR (/ar) + EN (/en) + ES (/es),
 *  each entry carrying its hreflang alternates. 31 canonical paths
 *  (12 static + 2 properties + 17 units) × 4 languages = 124 URLs. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: { path: string; changeFrequency: 'weekly' | 'monthly' | 'yearly'; priority: number }[] = [
    { path: '/', changeFrequency: 'weekly', priority: 1 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/a-propos', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/guide-tanger', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/guide-idrissia-bendiban', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/appartements-luxe-tanger', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/appartements-famille-tanger', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/sejour-romantique-tanger', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/appartements-centre-tanger', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/conditions', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/annulation', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/confidentialite', changeFrequency: 'yearly', priority: 0.3 },
    ...(await getProperties()).map((p) => ({
      path: `/proprietes/${p.slug}`, changeFrequency: 'weekly' as const, priority: 0.9,
    })),
    ...(await listUnits()).map((u) => ({
      path: `/appartements/${u.slug}`, changeFrequency: 'weekly' as const, priority: 0.8,
    })),
  ];
  return pages.flatMap((page) =>
    LANGS.map((lang) => ({
      url: localeUrl(lang, page.path),
      // No lastModified: content dates are not tracked per page, and a
      // fabricated 'now' on every crawl would be a false freshness signal.
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: { languages: languageAlternates(page.path) },
    })),
  );
}
