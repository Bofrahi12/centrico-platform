'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Admin nav labels FR/AR/EN (Vision 5.0); page bodies remain FR for now.
const NAV: [string, Record<'fr' | 'ar' | 'en', string>][] = [
  ['/admin', { fr: "Vue d'ensemble", ar: 'نظرة عامة', en: 'Overview' }],
  ['/admin/reservations', { fr: 'Réservations', ar: 'الحجوزات', en: 'Reservations' }],
  ['/admin/clients', { fr: 'Clients (CRM)', ar: 'الزبناء', en: 'Clients (CRM)' }],
  ['/admin/calendrier', { fr: 'Calendrier', ar: 'التقويم', en: 'Calendar' }],
  ['/admin/appartements', { fr: 'Appartements', ar: 'الشقق', en: 'Apartments' }],
  ['/admin/proprietes', { fr: 'Propriétés', ar: 'العقارات', en: 'Properties' }],
  ['/admin/tarifs', { fr: 'Tarifs', ar: 'الأسعار', en: 'Rates' }],
  ['/admin/statistiques', { fr: 'Statistiques', ar: 'الإحصائيات', en: 'Statistics' }],
  ['/admin/synchronisation', { fr: 'Synchronisation', ar: 'المزامنة', en: 'Synchronisation' }],
  ['/admin/notifications', { fr: 'Notifications', ar: 'الإشعارات', en: 'Notifications' }],
  ['/admin/parametres', { fr: 'Paramètres', ar: 'الإعدادات', en: 'Settings' }],
];
const ROLE_LABEL: Record<string, string> = {
  owner: 'Super Admin (propriétaire)', admin: 'Property Manager', staff: 'Réception',
};

export default function Sidebar({ email, role }: { email: string; role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [badge, setBadge] = useState<{ pending: number; unread: number }>({ pending: 0, unread: 0 });
  const [lang, setLang] = useState<'fr' | 'ar' | 'en'>('fr');
  useEffect(() => {
    const saved = window.localStorage.getItem('centrico_admin_lang');
    if (saved === 'fr' || saved === 'ar' || saved === 'en') setLang(saved);
  }, []);
  const pickLang = (l: 'fr' | 'ar' | 'en') => {
    setLang(l);
    try { window.localStorage.setItem('centrico_admin_lang', l); } catch { /* private mode */ }
  };
  useEffect(() => {
    let alive = true;
    const load = () => fetch('/api/admin/notifications')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (alive && d) setBadge({ pending: d.pendingCount ?? 0, unread: d.unreadCount ?? 0 }); })
      .catch(() => {});
    load();
    const t = setInterval(load, 60000);
    return () => { alive = false; clearInterval(t); };
  }, [pathname]);
  const isActive = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);

  async function logout() {
    setBusy(true);
    try { await fetch('/api/admin/logout', { method: 'POST' }); } catch { /* session gone anyway */ }
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <aside className="adm-sidebar">
      <div className="adm-brand">
        <div className="adm-brand-name">CENTRICO</div>
        <div className="adm-brand-sub">Administration</div>
      </div>
      <nav className="adm-nav">
        {NAV.map(([href, label]) => (
          <Link key={href} href={href} className={isActive(href) ? 'adm-active' : ''}>
            {label[lang]}
            {href === '/admin/notifications' && (badge.pending + badge.unread) > 0 && (
              <span className="adm-bell" title={`${badge.pending} demande(s) en attente, ${badge.unread} alerte(s) non lue(s)`}>
                🔔 {badge.pending + badge.unread}
              </span>
            )}
            {href === '/admin/reservations' && badge.pending > 0 && (
              <span className="adm-bell">{badge.pending}</span>
            )}
          </Link>
        ))}
      </nav>
      <div className="adm-sidebar-foot">
        <div className="adm-user">{email}<br /><span className="adm-muted">{ROLE_LABEL[role] ?? role}</span>
          <div className="adm-lang" role="group" aria-label="Langue de navigation">
            {(['fr', 'ar', 'en'] as const).map((l) => (
              <button key={l} type="button" className={lang === l ? 'adm-lang-on' : ''}
                onClick={() => pickLang(l)}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
        <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={logout} disabled={busy}>
          {busy ? '…' : 'Déconnexion'}
        </button>
      </div>
    </aside>
  );
}
