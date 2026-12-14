// Shared shell for legal / policy pages (server component, localized).
import type { ReactNode } from 'react';
import Chrome from './Chrome';
import { whatsappLink } from '@/lib/whatsapp';
import { bookingWhatsappMessageLang, dict, type Lang } from '@/lib/i18n';

export default async function PolicyPage({
  eyebrow, title, intro, children, lang = 'fr', currentPath = '/',
}: {
  eyebrow: string;
  title: ReactNode;
  intro: string;
  children: ReactNode;
  lang?: Lang;
  currentPath?: string;
}) {
  const wa = await whatsappLink(bookingWhatsappMessageLang(lang, {}));
  return (
    <Chrome common={dict(lang).common} whatsappHref={wa} variant="solid" lang={lang} currentPath={currentPath}>
      <section className="plain-head">
        <div className="wrap">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="lead">{intro}</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="prose">{children}</div>
        </div>
      </section>
    </Chrome>
  );
}
