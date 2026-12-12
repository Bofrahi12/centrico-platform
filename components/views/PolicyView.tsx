// Legal/policy page view: renders a PolicyDoc (lib/i18n/policy.ts) with
// **bold** and [label](/path) inline markup, links localized per language.
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import PolicyPage from '@/components/PolicyPage';
import { CHECKIN, CHECKOUT, PHONE_FIXED_DISPLAY, PHONE_MOBILE_DISPLAY } from '@/components/format';
import { localePath, pageMetadata, tpl, type Lang } from '@/lib/i18n';
import type { PolicyBlock, PolicyDoc } from '@/lib/i18n/policy';

export function policyMetadata(lang: Lang, path: string, doc: PolicyDoc): Metadata {
  return pageMetadata({
    lang,
    path,
    title: doc.metaTitle,
    description: doc.metaDescription,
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

export default function PolicyView({
  lang, path, doc,
}: { lang: Lang; path: string; doc: PolicyDoc }) {
  return (
    <PolicyPage
      lang={lang}
      currentPath={path}
      eyebrow={doc.eyebrow}
      title={<>{doc.titleA} <em>{doc.titleB}</em></>}
      intro={doc.intro}
    >
      {doc.blocks.map((block, i) => <Block key={i} lang={lang} block={block} />)}
    </PolicyPage>
  );
}
