'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import TrackLink from './TrackLink';
import Magnetic from './Magnetic';
import { PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL, PHONE_MOBILE_DISPLAY, PHONE_MOBILE_TEL, trackFirstPartyEvent } from './format';
import {
  LANGS, LANG_COOKIE, LANG_LABELS, LANG_SHORT, localePath, tpl, type Lang,
} from '@/lib/i18n/client';
import type { Dict } from '@/lib/i18n/dict';
import { MAPS_PROFILES } from '@/lib/maps-profiles';

/** Vision 3.0 local strings (dict untouched by this lane). */
const V3 = {
  fr: {
    artOfStaying: 'THE ART OF STAYING',
    menuTagline: 'Deux adresses, une même attention.',
    footerBuildings: 'Nos établissements',
    discoverBuilding: 'Découvrir', mapsProfile: 'Voir sur Google Maps',
    landingLuxe: 'Appartements de luxe', landingFamille: 'Appartements familiaux', landingRomantique: 'Séjour romantique', landingCentre: 'Appartements au centre',
  },
  en: {
    artOfStaying: 'THE ART OF STAYING',
    menuTagline: 'Two addresses, the same attention.',
    footerBuildings: 'Our properties',
    discoverBuilding: 'Discover', mapsProfile: 'See us on Google Maps',
    landingLuxe: 'Luxury apartments', landingFamille: 'Family apartments', landingRomantique: 'Romantic stay', landingCentre: 'Central apartments',
  },
  ar: {
    artOfStaying: 'THE ART OF STAYING',
    menuTagline: 'عنوانان، وعناية واحدة.',
    footerBuildings: 'منشآتنا',
    discoverBuilding: 'اكتشفوا', mapsProfile: 'شوفنا في Google Maps',
    landingLuxe: 'شقق فاخرة', landingFamille: 'شقق عائلية', landingRomantique: 'إقامة رومانسية', landingCentre: 'شقق في الوسط',
  },
  es: {
    artOfStaying: 'THE ART OF STAYING',
    menuTagline: 'Dos direcciones, la misma atención.',
    footerBuildings: 'Nuestros establecimientos',
    discoverBuilding: 'Descubrir', mapsProfile: 'Ver en Google Maps',
    landingLuxe: 'Apartamentos de lujo', landingFamille: 'Apartamentos familiares', landingRomantique: 'Estancia romántica', landingCentre: 'Apartamentos céntricos',
  },
} as const;

export function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.9-4.45 9.9-9.91C21.94 6.45 17.5 2 12.04 2zm0 18.13a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.12-1.05-.38-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.49-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28z" />
    </svg>
  );
}

/** Language switcher: links to the same page in FR / AR / EN and persists the
 *  choice in the centrico-lang cookie (middleware also refreshes it). */
export function LanguageSwitcher({
  lang, currentPath, className = '', languageLabel,
}: {
  lang: Lang;
  currentPath: string;
  className?: string;
  languageLabel: string;
}) {
  // Preserve the query string (unit/dates/guests on /reservation,
  // ref on confirmation): dropping it silently fell back to Centrico 1
  // (audit P1). Read after mount; SSR href is the plain path.
  const [suffix, setSuffix] = useState('');
  useEffect(() => {
    setSuffix(window.location.search + window.location.hash);
  }, []);
  const remember = (l: Lang) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    if (l !== lang) {
      trackFirstPartyEvent('language_switch', { lang: l, location: `from_${lang}` });
    }
  };
  return (
    <nav className={`lang-switch v3-lang-switch ${className}`} aria-label={languageLabel}>
      {LANGS.map((l) => (
        <a
          key={l}
          href={`${localePath(l, currentPath)}${suffix}`}
          hrefLang={l === 'ar' ? 'ar-MA' : l === 'fr' ? 'fr-MA' : l === 'es' ? 'es-ES' : 'en'}
          lang={l}
          aria-label={LANG_LABELS[l]}
          aria-current={l === lang ? 'true' : undefined}
          className={l === lang ? 'active v3-lang-active' : 'v3-lang-link'}
          onClick={() => remember(l)}
        >
          {LANG_SHORT[l]}
        </a>
      ))}
    </nav>
  );
}

interface Props {
  /** Server-passed dict.common slice (Phase 2b: no dictionaries in client JS). */
  common: Dict['common'];
  children: ReactNode;
  whatsappHref: string;
  variant?: 'overlay' | 'solid';
  lang?: Lang;
  currentPath?: string;
}

/** Home sections that light up their nav entry while in view (Vision 3.0).
 *  `maison`/`etablissements` map back to Accueil so the indicator never
 *  points at a section the nav does not name. */
const SECTION_TO_NAV: Record<string, string> = {
  maison: 'home',
  etablissements: 'home',
  collection: 'apartments',
  surprises: 'surprises',
  galerie: 'apartments',
  faq: 'home',
};

/** Customer-site chrome: header, footer, floating WhatsApp. Kept out of the
 *  root layout so admin pages stay clean. */
export default function Chrome({
  common, children, whatsappHref, variant = 'overlay', lang = 'fr', currentPath = '/',
}: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  // The floating WhatsApp button must never overlap the availability
  // search, the booking panel or the sticky mobile bar: it fades out
  // while any of those is on screen.
  const [waHidden, setWaHidden] = useState(false);
  // Active home section (IntersectionObserver), null = route-based active.
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const t = { common };
  const v3 = V3[lang];
  const p = (path: string) => localePath(lang, path);

  const NAV = [
    { key: 'home', href: p('/'), label: t.common.navHome, match: '/' },
    { key: 'centrico-1', href: p('/proprietes/centrico-1'), label: lang === 'ar' ? 'سنتريكو 1 · الإدريسية' : 'Centrico 1 · Idrissia', match: '/proprietes/centrico-1' },
    { key: 'centrico-2', href: p('/proprietes/centrico-2'), label: lang === 'ar' ? 'سنتريكو 2 · بندبان' : 'Centrico 2 · Bendiban', match: '/proprietes/centrico-2' },
    { key: 'apartments', href: `${p('/')}#collection`, label: t.common.navApartments, match: '/appartements' },
    { key: 'surprises', href: `${p('/')}#surprises`, label: t.common.navSurprises, match: '' },
    { key: 'contact', href: p('/contact'), label: t.common.navContact, match: '/contact' },
  ];
  const routeActive = (match: string) =>
    match !== '' && (match === '/' ? currentPath === '/' : currentPath.startsWith(match));
  // On home, the section in view wins over the route match (so Surprises
  // and Appartements finally show an active state); elsewhere route wins.
  const navState = (n: (typeof NAV)[number]): 'page' | 'location' | undefined => {
    if (currentPath === '/' && activeSection) {
      return activeSection === n.key ? 'location' : undefined;
    }
    return routeActive(n.match) ? 'page' : undefined;
  };

  useEffect(() => {
    let raf = 0;
    let ticking = false;
    let lastScrolled: boolean | null = null;
    const update = () => {
      ticking = false;
      const next = window.scrollY > 40;
      if (next !== lastScrolled) { lastScrolled = next; setScrolled(next); }
      // Reading-progress hairline under the header (presentational only,
      // written straight to the DOM to avoid re-rendering on scroll).
      const el = headerRef.current;
      if (el) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        el.style.setProperty('--v3-scroll-progress', ratio.toFixed(4));
      }
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; raf = requestAnimationFrame(update); }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Active-section indicator (home only). A narrow band across the middle
  // of the viewport decides which section the guest is "in".
  useEffect(() => {
    if (currentPath !== '/') return;
    const sections = Object.keys(SECTION_TO_NAV)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;
    const inBand = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) inBand.add(e.target.id);
          else inBand.delete(e.target.id);
        });
        // Last section in document order wins if two share the band.
        const current = sections.map((s) => s.id).filter((id) => inBand.has(id)).pop();
        setActiveSection(current ? SECTION_TO_NAV[current] : null);
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 },
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [currentPath]);


  // Visible-motion pass: one observer reveals every .mx-io element
  // (section heads, cards, rows, footer) as it enters the viewport.
  // Hidden state only exists under html.mx-on (added here), so no-JS
  // and reduced-motion always see full content. MutationObserver
  // picks up dynamically mounted .mx-io (collection filter changes).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('mx-on');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('mx-in'); io.unobserve(e.target); }
      }),
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
    );
    const watch = () => document
      .querySelectorAll('.mx-io:not(.mx-in)')
      .forEach((el) => io.observe(el));
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    // Safety: never leave in-viewport content hidden.
    const fallback = window.setTimeout(() => {
      document.querySelectorAll('.mx-io:not(.mx-in)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('mx-in');
      });
    }, 3000);
    return () => {
      io.disconnect(); mo.disconnect(); window.clearTimeout(fallback);
      document.documentElement.classList.remove('mx-on');
    };
  }, [currentPath]);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menu]);

  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    menuRef.current?.querySelector<HTMLElement>('.menu-close')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenu(false); burgerRef.current?.focus(); }
      if (e.key === 'Tab' && menuRef.current) {
        const focusables = Array.from(
          menuRef.current.querySelectorAll<HTMLElement>('a[href], button'),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menu]);

  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll('#disponibilites, .booking-panel, .sticky-bar, .search-card'),
    );
    if (targets.length === 0) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) visible.add(e.target);
          else visible.delete(e.target);
        });
        setWaHidden(visible.size > 0);
      },
      { threshold: 0 },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const menuLinks = [
    ...NAV.map((n) => ({ href: n.href, label: n.label, state: navState(n) })),
    {
      href: p('/reservation'),
      label: t.common.reservation,
      state: currentPath.startsWith('/reservation') ? ('page' as const) : undefined,
    },
  ];

  return (
    <>
      <a className="skip-link v3-skip-link" href="#contenu">{t.common.skipToContent}</a>
      <header
        ref={headerRef}
        className={`site-header v3-header v3-header-${variant} ${variant === 'solid' ? 'solid' : ''} ${scrolled ? 'scrolled v3-header-scrolled' : ''}`}
      >
        <div className="header-in v3-header-in">
          <a href={p('/')} className="brand v3-brand" aria-label={t.common.brandAria}>
            <b dir="ltr">CENTRICO</b><span>{t.common.brandSub}</span>
          </a>
          <nav className="main-nav v3-nav" aria-label={t.common.navAria}>
            {NAV.map((n) => {
              const state = navState(n);
              /* Header clips at ~1024px (Réserver pushed +28px out):
                 secondary items + building district suffixes carry
                 hooks so globals.css can shed them ≤1100px — both stay
                 reachable via the burger menu / footer. */
              const secondary = n.key === 'surprises' || n.key === 'contact';
              const [head, ...rest] = n.label.split(' · ');
              return (
                <a key={n.key} href={n.href}
                  className={`v3-nav-link ${secondary ? 'v3-nav-secondary ' : ''}${state ? 'active v3-nav-link-active' : ''}`}
                  aria-current={state}>
                  {head}
                  {rest.length > 0 && (
                    <span className="v3-nav-district">{` · ${rest.join(' · ')}`}</span>
                  )}
                  <span className="v3-nav-indicator" aria-hidden="true" />
                </a>
              );
            })}
          </nav>
          <div className="header-cta v3-header-cta">
            <LanguageSwitcher lang={lang} currentPath={currentPath} languageLabel={t.common.language} />
            <TrackLink href={PHONE_MOBILE_TEL} event="phone_click" eventParams={{ location: 'header', lang }} className="header-phone v3-header-phone">
              <span dir="ltr">{PHONE_MOBILE_DISPLAY}</span>
            </TrackLink>
            {/* Desktop path to the booking form itself (audit B14): the
                Réserver button still goes to the availability search. */}
            <a
              href={p('/reservation')}
              className={`v3-reservation-link ${currentPath.startsWith('/reservation') ? 'active v3-nav-link-active' : ''}`}
              aria-current={currentPath.startsWith('/reservation') ? 'page' : undefined}
            >
              {t.common.reservation}
            </a>
            <Magnetic className="v3-header-magnetic">
              {/* On a unit page, Réserver keeps that unit (reservation
                  form prefilled) instead of dropping to home search. */}
              <a
                href={currentPath.startsWith('/appartements/')
                  ? `${p('/reservation')}?unit=${encodeURIComponent(currentPath.split('/')[2] || '')}`
                  : `${p('/')}#disponibilites`}
                className="btn small-btn light v3-reserve-btn"
              >{t.common.reserve}</a>
            </Magnetic>
            <button type="button" ref={burgerRef} className="burger v3-burger" aria-label={t.common.openMenu} aria-expanded={menu} aria-controls="centrico-mobile-menu" onClick={() => setMenu(true)}>
              <i /><i /><i />
            </button>
          </div>
        </div>
        <span className="v3-scroll-progress" aria-hidden="true" />
      </header>

      {menu && (
        <div ref={menuRef} id="centrico-mobile-menu" className="mobile-menu v3-mobile-menu" role="dialog" aria-modal="true" aria-label={t.common.menu}>
          <button type="button" className="menu-close v3-menu-close" aria-label={t.common.closeMenu} onClick={() => setMenu(false)}>×</button>
          <div className="v3-menu-brand" aria-hidden="true">
            <b dir="ltr">CENTRICO</b>
            <span dir="ltr">{v3.artOfStaying}</span>
            <p>{v3.menuTagline}</p>
          </div>
          <nav className="v3-menu-nav" aria-label={t.common.navAria}>
            {menuLinks.map((n, i) => (
              <a
                key={n.href + n.label}
                className={`mlink v3-menu-link ${n.state ? 'active v3-menu-link-active' : ''}`}
                style={{ '--v3-stagger': i } as CSSProperties}
                href={n.href}
                aria-current={n.state}
                onClick={() => setMenu(false)}
              >
                <span className="v3-menu-link-label">{n.label}</span>
                <span className="v3-menu-link-arrow" aria-hidden="true">→</span>
              </a>
            ))}
          </nav>
          <div className="v3-menu-lang" style={{ '--v3-stagger': menuLinks.length } as CSSProperties}>
            <LanguageSwitcher lang={lang} currentPath={currentPath} className="in-menu" languageLabel={t.common.language} />
          </div>
          <div className="menu-foot v3-menu-foot" style={{ '--v3-stagger': menuLinks.length + 1 } as CSSProperties}>
            <TrackLink href={whatsappHref} event="whatsapp_click" eventParams={{ location: 'mobile_menu', lang }} className="btn wa v3-menu-wa">
              <WhatsAppIcon size={19} /> WhatsApp <span dir="ltr">{PHONE_MOBILE_DISPLAY}</span>
            </TrackLink>
            <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'mobile_menu', lang }} className="btn outline-light">
              {tpl(t.common.callFixed, { number: PHONE_FIXED_DISPLAY })}
            </TrackLink>
          </div>
        </div>
      )}

      {/* tabIndex -1: skip-link must move keyboard focus, not just scroll */}
      <main id="contenu" tabIndex={-1}>{children}</main>

      <footer className="site-footer v3-footer">
        <div className="wrap">
          <div className="v3-footer-art mx-io" dir="ltr" aria-hidden="true">{v3.artOfStaying}</div>
          <div className="footer-grid v3-footer-grid mx-io">
            <div className="footer-brand v3-footer-brand">
              <b dir="ltr">CENTRICO</b>
              <div className="slogan v3-footer-tagline" dir="ltr">{v3.artOfStaying}</div>
              <p>{t.common.footerTagline}</p>
              <div className="v3-footer-lang">
                <span className="v3-footer-lang-label">{t.common.language}</span>
                <LanguageSwitcher lang={lang} currentPath={currentPath} className="in-footer" languageLabel={t.common.language} />
              </div>
            </div>
            <div className="v3-footer-col">
              <h3>{v3.footerBuildings}</h3>
              <div className="f-links v3-footer-buildings">
                <a className="v3-footer-building" href={p('/proprietes/centrico-1')}>
                  <span className="v3-footer-building-name">CENTRICO 1 — Idrissia</span>
                  <span className="v3-footer-building-addr">Av Tarik Ibn Ziad N°64, {t.common.tangier}</span>
                  <span className="v3-footer-building-cta">{v3.discoverBuilding} <span aria-hidden="true">→</span></span>
                </a>
                <a className="v3-footer-building" href={p('/proprietes/centrico-2')}>
                  <span className="v3-footer-building-name">CENTRICO 2 — Bendiban</span>
                  <span className="v3-footer-building-addr">Rue Florencia Lt 74, {t.common.tangier}</span>
                  <span className="v3-footer-building-cta">{v3.discoverBuilding} <span aria-hidden="true">→</span></span>
                </a>
                <a href={MAPS_PROFILES['centrico-1'].url} target="_blank" rel="noopener noreferrer">CENTRICO 1 — {v3.mapsProfile}</a>
                <a href={MAPS_PROFILES['centrico-2'].url} target="_blank" rel="noopener noreferrer">CENTRICO 2 — {v3.mapsProfile}</a>
              </div>
            </div>
            <div className="v3-footer-col">
              <h3>{t.common.footerContact}</h3>
              <div className="f-links">
                <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'footer', lang }}>{t.common.footerFixed} : <span dir="ltr">{PHONE_FIXED_DISPLAY}</span></TrackLink>
                <TrackLink href={PHONE_MOBILE_TEL} event="phone_click" eventParams={{ location: 'footer', lang }}>{t.common.footerMobile} : <span dir="ltr">{PHONE_MOBILE_DISPLAY}</span></TrackLink>
                <TrackLink href={whatsappHref} event="whatsapp_click" eventParams={{ location: 'footer', lang }}>WhatsApp : <span dir="ltr">{PHONE_MOBILE_DISPLAY}</span></TrackLink>
                <a href={p('/contact')}>{t.common.footerContactPage}</a>
                <a href="https://www.instagram.com/centrico_hospitality_tanger" target="_blank" rel="noopener noreferrer">
                  {t.common.footerInstagram} : <span dir="ltr">@centrico_hospitality_tanger</span>
                </a>
              </div>
            </div>
            <div className="v3-footer-col">
              <h3>{t.common.footerInfo}</h3>
              <div className="f-links">
                <a href={p('/reservation')}>{t.common.footerRequest}</a>
                <a href={`${p('/')}#collection`}>{t.common.navApartments}</a>
                <a href={`${p('/')}#surprises`}>{t.common.navSurprises}</a>
                <a href={`${p('/')}#faq`}>{t.common.footerFaq}</a>
                <a href={p('/a-propos')}>{lang === 'ar' ? 'حول سنتريكو' : lang === 'en' ? 'About CENTRICO' : lang === 'es' ? 'Acerca de CENTRICO' : 'À propos de CENTRICO'}</a>
                <a href={p('/guide-tanger')}>{lang === 'ar' ? 'دليل طنجة' : lang === 'en' ? 'Tangier guide' : lang === 'es' ? 'Guía de Tánger' : 'Guide de Tanger'}</a>
                <a href={p('/guide-idrissia-bendiban')}>{lang === 'ar' ? 'الإدريسية أم بندبان؟' : lang === 'en' ? 'Idrissia or Bendiban?' : lang === 'es' ? '¿Idrissia o Bendiban?' : 'Idrissia ou Bendiban ?'}</a>
                <a href={p('/appartements-luxe-tanger')}>{v3.landingLuxe}</a>
                <a href={p('/appartements-famille-tanger')}>{v3.landingFamille}</a>
                <a href={p('/sejour-romantique-tanger')}>{v3.landingRomantique}</a>
                <a href={p('/appartements-centre-tanger')}>{v3.landingCentre}</a>
                <a href={p('/conditions')}>{t.common.footerConditions}</a>
                <a href={p('/annulation')}>{t.common.footerCancellation}</a>
                <a href={p('/confidentialite')}>{t.common.footerPrivacy}</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom v3-footer-bottom mx-io">
            <span>{tpl(t.common.footerRights, { year: new Date().getFullYear() })}</span>
            <span dir="ltr" className="v3-footer-art-small">{v3.artOfStaying}</span>
            <span>{t.common.footerHours}</span>
          </div>
        </div>
      </footer>

      <a
        href={whatsappHref}
        className={`wa-float v3-wa-float ${waHidden ? 'wa-hidden v3-wa-hidden' : ''}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.common.whatsappWrite}
        aria-hidden={waHidden}
        tabIndex={waHidden ? -1 : 0}
        onClick={() => trackFirstPartyEvent('whatsapp_click', { location: 'floating_button', lang })}
      >
        <WhatsAppIcon size={24} /><span>WhatsApp</span>
      </a>
    </>
  );
}
