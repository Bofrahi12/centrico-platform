// Legal/policy page view: renders a PolicyDoc (lib/i18n/policy.ts) with
// **bold** and [label](/path) inline markup, links localized per language.
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import PolicyPage from '@/components/PolicyPage';
import PageView from '@/components/PageView';
import { breadcrumbLd, organizationLd, ORG_ID, SITE, jsonLdScript } from '@/lib/seo';
import { CHECKIN, CHECKOUT, PHONE_FIXED_DISPLAY, PHONE_MOBILE_DISPLAY } from '@/components/format';
import { dict, htmlLang, localePath, pageMetadata, tpl, type Lang } from '@/lib/i18n';
import type { PolicyBlock, PolicyDoc } from '@/lib/i18n/policy';
import { cancellationApproval, overridePendingCancellation } from '@/lib/setup-center';

const GUIDE_IMAGES: Record<string, string> = {
  '/guide-tanger': '/media/units/centrico-16-1.jpg',
  '/guide-idrissia-bendiban': '/media/units/centrico-4-2.jpg',
};

export function policyMetadata(lang: Lang, path: string, doc: PolicyDoc): Metadata {
  const isGuide = path.startsWith('/guide');
  const isAbout = path === '/a-propos';
  // Absolute titles everywhere: guide/about titles already carry the
  // brand; policy titles get a short brand suffix. No template pile-up.
  const title = isGuide || isAbout ? doc.metaTitle : `${doc.metaTitle} | CENTRICO`;
  return pageMetadata({
    lang,
    path,
    title,
    absoluteTitle: true,
    description: doc.metaDescription,
    ogTitle: title,
    ogDescription: doc.metaDescription,
    ...(isGuide || isAbout ? { ogType: 'article' as const } : {}),
    image: GUIDE_IMAGES[path] ?? '/media/units/centrico-16-1.jpg',
    imageAlt: doc.metaTitle,
  });
}

function renderInline(lang: Lang, text: string): ReactNode[] {
  const filled = tpl(text, {
    checkin: CHECKIN,
    checkout: CHECKOUT,
    fixed: PHONE_FIXED_DISPLAY,
    mobile: PHONE_MOBILE_DISPLAY,
  });
  // Split on **bold** and [label](/path)
  const parts = filled.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return <a key={i} href={localePath(lang, link[2])}>{link[1]}</a>;
    }
    return <span key={i}>{part}</span>;
  });
}

function Block({ lang, block }: { lang: Lang; block: PolicyBlock }) {
  if ('h' in block) return <h2>{renderInline(lang, block.h)}</h2>;
  if ('p' in block) return <p>{renderInline(lang, block.p)}</p>;
  if ('note' in block) return <p className="note">{renderInline(lang, block.note)}</p>;
  if ('small' in block) return <p className="small">{renderInline(lang, block.small)}</p>;
  return (
    <ul>
      {block.ul.map((item, i) => <li key={i}>{renderInline(lang, item)}</li>)}
    </ul>
  );
}

export default async function PolicyView({
  lang, path, doc,
}: { lang: Lang; path: string; doc: PolicyDoc }) {
  const t = dict(lang);
  // D1 fix: approved+published cancellation terms render on the public
  // cancellation/terms pages; pending keeps the static neutral copy.
  // Pages are force-dynamic so approve/unpublish needs no redeploy.
  if (path === '/annulation' || path === '/conditions') {
    const approval = await cancellationApproval().catch(() => null);
    if (approval?.status === 'approved_published') {
      const ov = (txt: string) => overridePendingCancellation(txt, approval, lang);
      doc = { ...doc, blocks: doc.blocks.map((b) =>
        'p' in b ? { p: ov(b.p) }
        : 'note' in b ? { note: ov(b.note) }
        : 'small' in b ? { small: ov(b.small) }
        : 'ul' in b ? { ul: b.ul.map(ov) }
        : b) };
    }
  }
  const isGuide = path.startsWith('/guide');
  const isAbout = path === '/a-propos';
  const url = `${SITE}${localePath(lang, path)}`;
  return (
    <>
      {isGuide && <PageView event="guide_view" lang={lang} />}
      {isAbout && <PageView event="about_view" lang={lang} />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(breadcrumbLd([
            { name: t.common.navHome, path: '/' },
            { name: doc.metaTitle, path },
          ], lang)),
        }}
      />
      {isAbout && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript({
              '@context': 'https://schema.org',
              '@type': 'AboutPage',
              name: doc.metaTitle,
              description: doc.metaDescription,
              inLanguage: htmlLang(lang),
              url,
              mainEntity: { '@id': ORG_ID },
              about: { '@id': ORG_ID },
            }),
          }}
        />
      )}
      {isGuide && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript({
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: doc.metaTitle,
              description: doc.metaDescription,
              inLanguage: htmlLang(lang),
              mainEntityOfPage: url,
              image: GUIDE_IMAGES[path] ? `${SITE}${GUIDE_IMAGES[path]}` : undefined,
              author: { '@id': ORG_ID },
              publisher: {
                '@type': 'Organization',
                '@id': ORG_ID,
                name: 'Centrico Hospitality',
                logo: { '@type': 'ImageObject', url: `${SITE}/apple-icon.png` },
              },
            }),
          }}
        />
      )}
      {(isGuide || isAbout) && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationLd(lang)) }}
        />
      )}
    <PolicyPage
      lang={lang}
      currentPath={path}
      eyebrow={doc.eyebrow}
      title={<>{doc.titleA} <em>{doc.titleB}</em></>}
      intro={doc.intro}
    >
      {doc.blocks.map((block, i) => <Block key={i} lang={lang} block={block} />)}
      {(isGuide || isAbout) && (
        <p className="note" style={{ marginTop: 32 }}>
          <a href={`${localePath(lang, '/')}#disponibilites`}>{t.common.checkAvailability}</a>
          {' · '}
          <a href={localePath(lang, '/reservation')}>{t.common.footerRequest}</a>
          {' · '}
          <a href={localePath(lang, '/contact')}>{t.common.navContact}</a>
          {' — '}{t.common.payAtArrival}.
          {isGuide && (
            <>
              {' · '}
              <a href={localePath(lang, '/appartements/centrico-4')}>Centrico 4</a>
              {' · '}
              <a href={localePath(lang, '/appartements/centrico-17')}>Centrico 17</a>
              {' · '}
              <a href={localePath(lang, '/appartements/centrico-8')}>Centrico 8</a>
              {' · '}
              <a href={localePath(lang, '/appartements-luxe-tanger')}>
                {lang === 'ar' ? 'شقق فاخرة في طنجة' : lang === 'en' ? 'Luxury apartments in Tangier' : lang === 'es' ? 'Apartamentos de lujo en Tánger' : 'Appartements de luxe à Tanger'}
              </a>
              {' · '}
              <a href={localePath(lang, '/appartements-famille-tanger')}>
                {lang === 'ar' ? 'شقق عائلية بغرفتين في طنجة' : lang === 'en' ? 'Two-bedroom family apartments in Tangier' : lang === 'es' ? 'Apartamentos familiares de dos dormitorios en Tánger' : 'Appartements familiaux deux-chambres à Tanger'}
              </a>
              {' · '}
              <a href={localePath(lang, '/sejour-romantique-tanger')}>
                {lang === 'ar' ? 'إقامة رومانسية في طنجة' : lang === 'en' ? 'Romantic stay in Tangier' : lang === 'es' ? 'Estancia romántica en Tánger' : 'Séjour romantique à Tanger'}
              </a>
              {' · '}
              <a href={localePath(lang, '/proprietes/centrico-1')}>
                {lang === 'ar' ? 'سنتريكو 1 — الإدريسية' : lang === 'en' ? 'CENTRICO 1 — Idrissia' : lang === 'es' ? 'CENTRICO 1 — Idrissia' : 'CENTRICO 1 — Idrissia'}
              </a>
              {' · '}
              <a href={localePath(lang, '/proprietes/centrico-2')}>
                {lang === 'ar' ? 'سنتريكو 2 — بندبان' : lang === 'en' ? 'CENTRICO 2 — Bendiban' : lang === 'es' ? 'CENTRICO 2 — Bendiban' : 'CENTRICO 2 — Bendiban'}
              </a>
            </>
          )}
        </p>
      )}
    </PolicyPage>
    </>
  );
}
