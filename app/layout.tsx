import type { Metadata } from 'next';
import { Cormorant_Garamond, IBM_Plex_Sans_Arabic, Manrope } from 'next/font/google';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import {
  LANG_HEADER, dict, dirOf, htmlLang, isLang, ogLocale, type Lang,
} from '@/lib/i18n';
import './globals.css';
import Analytics from '@/components/Analytics';
import AssistantMount from '@/components/AssistantMount';
import { getSetting } from '@/lib/db';

const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['normal'],
  variable: '--font-display',
  display: 'swap',
});

// Italic display face: same family look, but NOT preloaded (audit
// 2026-12-12: fonts were 51% of transfer). Loads on first use via
// --serif-italic in globals.css; display:swap keeps text visible.
const displayItalic = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['italic'],
  variable: '--font-display-italic',
  display: 'swap',
  preload: false,
});

const sans = Manrope({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

// Arabic (MSA) typeface: IBM Plex Sans Arabic, self-hosted by next/font at
// build time. Fallback stack lives in globals.css (--font-arabic-stack).
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
  // Not preloaded: FR/EN pages were downloading ~103KB of Arabic font
  // they never render. On /ar the @font-face triggers load on use.
  preload: false,
});

async function currentLang(): Promise<Lang> {
  const h = await headers();
  const v = h.get(LANG_HEADER);
  return isLang(v) ? v : 'fr';
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await currentLang();
  const t = dict(lang);
  return {
    metadataBase: new URL('https://centrico.ma'),
    title: {
      default: t.meta.siteTitle,
      template: t.meta.titleTemplate,
    },
    description: t.meta.siteDescription,
    openGraph: {
      type: 'website',
      locale: ogLocale(lang),
      siteName: 'Centrico Hospitality',
      images: [{
        url: '/media/units/centrico-16-1.jpg', alt: t.meta.ogAlt,
        width: 1440, height: 960, type: 'image/jpeg',
      }],
    },
    // Fallback card for routes without pageMetadata (e.g. 404);
    // per-page metadata overrides title/description/image.
    twitter: {
      card: 'summary_large_image',
      title: t.meta.siteTitle,
      description: t.meta.siteDescription,
      images: ['/media/units/centrico-16-1.jpg'],
    },
    robots: { index: true, follow: true },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: [{ url: '/apple-icon.png', sizes: '180x180' }],
    },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = await currentLang();
  // Smart Assistant on public pages only: middleware stamps
  // x-centrico-path there; admin/API requests never carry it.
  const isPublicPage = (await headers()).has('x-centrico-path');
  // GA4 ready-to-connect: placeholder IDs (G-XXXXXXXXXX) load nothing.
  let gaId = '';
  try {
    const v = (await getSetting('ga4_id', '')).trim();
    if (/^G-[A-Z0-9]{6,}$/.test(v) && !/^G-X+$/.test(v)) gaId = v;
  } catch { gaId = ''; }
  return (
    <html
      lang={htmlLang(lang)}
      dir={dirOf(lang)}
      className={`${display.variable} ${displayItalic.variable} ${sans.variable} ${arabic.variable}`}
    >
      <body>{children}{isPublicPage && <AssistantMount lang={lang} />}{gaId && <Analytics gaId={gaId} lang={lang} />}</body>
    </html>
  );
}
