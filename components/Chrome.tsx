'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import TrackLink from './TrackLink';
import { PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL, PHONE_MOBILE_DISPLAY, PHONE_MOBILE_TEL, pushEvent } from './format';
import {
  LANGS, LANG_COOKIE, LANG_LABELS, LANG_SHORT, dict, localePath, tpl, type Lang,
} from '@/lib/i18n';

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
  lang, currentPath, className = '',
}: {
  lang: Lang;
  currentPath: string;
  className?: string;
}) {
  const t = dict(lang);
  const remember = (l: Lang) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  };
  return (
    <nav className={`lang-switch ${className}`} aria-label={t.common.language}>
      {LANGS.map((l) => (
        <a
          key={l}
          href={localePath(l, currentPath)}
          hrefLang={l === 'ar' ? 'ar-MA' : l === 'fr' ? 'fr-MA' : 'en'}
          lang={l}
          aria-label={LANG_LABELS[l]}
          aria-current={l === lang ? 'true' : undefined}
          className={l === lang ? 'active' : undefined}
          onClick={() => remember(l)}
        >
          {LANG_SHORT[l]}
        </a>
      ))}
    </nav>
  );
}

interface Props {
  children: ReactNode;
  whatsappHref: string;
  variant?: 'overlay' | 'solid';
  lang?: Lang;
  currentPath?: string;
}

/** Customer-site chrome: header, footer, floating WhatsApp. Kept out of the
 *  root layout so admin pages stay clean. */
export default function Chrome({
  children, whatsappHref, variant = 'overlay', lang = 'fr', currentPath = '/',
}: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  // The floating WhatsApp button must never overlap the availability
  // search, the booking panel or the sticky mobile bar: it fades out
  // while any of those is on screen.
  const [waHidden, setWaHidden] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const t = dict(lang);
  const p = (path: string) => localePath(lang, path);

  const NAV = [
    { href: p('/'), label: t.common.navHome, match: '/' },
    { href: p('/proprietes/centrico-1'), label: 'Centrico 1', match: '/proprietes/centrico-1' },
    { href: p('/proprietes/centrico-2'), label: 'Centrico 2', match: '/proprietes/centrico-2' },
    { href: `${p('/')}#collection`, label: t.common.navApartments, match: '/appartements' },
    { href: `${p('/')}#surprises`, label: t.common.navSurprises, match: '' },
    { href: p('/contact'), label: t.common.navContact, match: '/contact' },
  ];
  const isActive = (match: string) =>
    match !== '' && (match === '/' ? currentPath === '/' : currentPath.startsWith(match));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  return (
    <>
      <a className="skip-link" href="#contenu">{t.common.skipToContent}</a>
      <header className={`site-header ${variant === 'solid' ? 'solid' : ''} ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-in">
          <a href={p('/')} className="brand" aria-label={t.common.brandAria}>
            <b dir="ltr">CENTRICO</b><span>{t.common.brandSub}</span>
          </a>
          <nav className="main-nav" aria-label={t.common.navAria}>
            {NAV.map((n) => (
              <a key={n.href + n.label} href={n.href}
                className={isActive(n.match) ? 'active' : undefined}
                aria-current={isActive(n.match) ? 'page' : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
          <div className="header-cta">
            <LanguageSwitcher lang={lang} currentPath={currentPath} />
            <TrackLink href={PHONE_MOBILE_TEL} event="phone_click" eventParams={{ location: 'header' }} className="header-phone">
              <span dir="ltr">{PHONE_MOBILE_DISPLAY}</span>
            </TrackLink>
            <a href={`${p('/')}#disponibilites`} className="btn small-btn light">{t.common.reserve}</a>
            <button ref={burgerRef} className="burger" aria-label={t.common.openMenu} aria-expanded={menu} onClick={() => setMenu(true)}>
              <i /><i /><i />
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div ref={menuRef} className="mobile-menu" role="dialog" aria-modal="true" aria-label={t.common.menu}>
          <button className="menu-close" aria-label={t.common.closeMenu} onClick={() => setMenu(false)}>×</button>
          {NAV.map((n) => (
            <a key={n.href + n.label} className="mlink" href={n.href} onClick={() => setMenu(false)}>{n.label}</a>
          ))}
          <a className="mlink" href={p('/reservation')} onClick={() => setMenu(false)}>{t.common.reservation}</a>
          <LanguageSwitcher lang={lang} currentPath={currentPath} className="in-menu" />
          <div className="menu-foot">
            <TrackLink href={whatsappHref} event="whatsapp_click" eventParams={{ location: 'mobile_menu' }} className="btn wa">
              <WhatsAppIcon size={19} /> WhatsApp <span dir="ltr">{PHONE_MOBILE_DISPLAY}</span>
            </TrackLink>
            <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'mobile_menu' }} className="btn outline-light">
              {tpl(t.common.callFixed, { number: PHONE_FIXED_DISPLAY })}
            </TrackLink>
          </div>
        </div>
      )}

      <main id="contenu">{children}</main>

      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-brand">
              <b dir="ltr">CENTRICO</b>
              <div className="slogan" dir="ltr">Luxury fit into your stay</div>
              <p>{t.common.footerTagline}</p>
              <LanguageSwitcher lang={lang} currentPath={currentPath} className="in-footer" />
            </div>
            <div>
              <h3>{t.common.footerAddresses}</h3>
              <div className="f-links">
                <a href={p('/proprietes/centrico-1')}>CENTRICO 1 — Idrissia<br />Av Tarik Ibn Ziad N°64, {t.common.tangier}</a>
                <a href={p('/proprietes/centrico-2')}>CENTRICO 2 — Bendiban<br />Rue Florencia Lt 74, {t.common.tangier}</a>
              </div>
            </div>
            <div>
              <h3>{t.common.footerContact}</h3>
              <div className="f-links">
                <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'footer' }}>{t.common.footerFixed} : <span dir="ltr">{PHONE_FIXED_DISPLAY}</span></TrackLink>
                <TrackLink href={PHONE_MOBILE_TEL} event="phone_click" eventParams={{ location: 'footer' }}>{t.common.footerMobile} : <span dir="ltr">{PHONE_MOBILE_DISPLAY}</span></TrackLink>
                <TrackLink href={whatsappHref} event="whatsapp_click" eventParams={{ location: 'footer' }}>WhatsApp : <span dir="ltr">{PHONE_MOBILE_DISPLAY}</span></TrackLink>
                <a href={p('/contact')}>{t.common.footerContactPage}</a>
                <a href="https://www.instagram.com/centrico_hospitality_tanger" target="_blank" rel="noopener noreferrer">
                  {t.common.footerInstagram} : <span dir="ltr">@centrico_hospitality_tanger</span>
                </a>
              </div>
            </div>
            <div>
              <h3>{t.common.footerInfo}</h3>
              <div className="f-links">
                <a href={p('/reservation')}>{t.common.footerRequest}</a>
                <a href={`${p('/')}#faq`}>{t.common.footerFaq}</a>
                <a href={p('/conditions')}>{t.common.footerConditions}</a>
                <a href={p('/annulation')}>{t.common.footerCancellation}</a>
                <a href={p('/confidentialite')}>{t.common.footerPrivacy}</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>{tpl(t.common.footerRights, { year: new Date().getFullYear() })}</span>
            <span>{t.common.footerHours}</span>
          </div>
        </div>
      </footer>

      <a
        href={whatsappHref}
        className={`wa-float ${waHidden ? 'wa-hidden' : ''}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.common.whatsappWrite}
        aria-hidden={waHidden}
        tabIndex={waHidden ? -1 : 0}
        onClick={() => pushEvent('whatsapp_click', { location: 'floating_button' })}
      >
        <WhatsAppIcon size={24} /><span>WhatsApp</span>
      </a>
    </>
  );
}
