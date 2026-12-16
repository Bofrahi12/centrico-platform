'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Admin nav labels FR/AR/EN (Vision 5.0); page bodies remain FR for now.
// Entries are role-scoped to mirror lib/permissions.ts (hiding is UX only;
// every API enforces its permission server-side regardless).
const NAV: [string, Record<'fr' | 'ar' | 'en', string>, string[]][] = [
  ['/admin', { fr: "Vue d'ensemble", ar: 'نظرة عامة', en: 'Overview' }, ['owner', 'admin', 'staff']],
  ['/admin/reservations', { fr: 'Réservations', ar: 'الحجوزات', en: 'Reservations' }, ['owner', 'admin', 'staff']],
  ['/admin/clients', { fr: 'Clients (CRM)', ar: 'الزبناء', en: 'Clients (CRM)' }, ['owner', 'admin']],
  ['/admin/calendrier', { fr: 'Calendrier', ar: 'التقويم', en: 'Calendar' }, ['owner', 'admin', 'staff']],
  ['/admin/appartements', { fr: 'Appartements', ar: 'الشقق', en: 'Apartments' }, ['owner', 'admin', 'staff']],
  ['/admin/proprietes', { fr: 'Propriétés', ar: 'العقارات', en: 'Properties' }, ['owner', 'admin', 'staff']],
  ['/admin/tarifs', { fr: 'Tarifs', ar: 'الأسعار', en: 'Rates' }, ['owner', 'admin', 'staff']],
  ['/admin/paiements', { fr: 'Paiements', ar: 'المدفوعات', en: 'Payments' }, ['owner', 'admin']],
  ['/admin/marketing', { fr: 'Marketing', ar: 'التسويق', en: 'Marketing' }, ['owner', 'admin', 'marketing']],
  ['/admin/statistiques', { fr: 'Statistiques', ar: 'الإحصائيات', en: 'Statistics' }, ['owner', 'admin', 'marketing']],
  ['/admin/croissance', { fr: 'Croissance', ar: 'النمو', en: 'Growth' }, ['owner', 'admin', 'marketing']],
  ['/admin/synchronisation', { fr: 'Synchronisation', ar: 'المزامنة', en: 'Synchronisation' }, ['owner', 'admin']],
  ['/admin/integrations', { fr: 'Intégration & configuration', ar: 'التكاملات', en: 'Integrations' }, ['owner', 'admin']],
  ['/admin/notifications', { fr: 'Notifications', ar: 'الإشعارات', en: 'Notifications' }, ['owner', 'admin', 'staff']],
  ['/admin/parametres', { fr: 'Paramètres', ar: 'الإعدادات', en: 'Settings' }, ['owner', 'admin']],
];
const ROLE_LABEL: Record<string, string> = {
  owner: 'Super Admin (propriétaire)', admin: 'Property Manager',
  staff: 'Réception', marketing: 'Marketing',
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
    // D2: setup center language switch updates the sidebar live.
    const onLang = (e: Event) => {
      const l = (e as CustomEvent).detail;
      if (l === 'fr' || l === 'ar' || l === 'en') setLang(l);
    };
    window.addEventListener('centrico-admin-lang', onLang);
    return () => window.removeEventListener('centrico-admin-lang', onLang);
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
    <aside className="adm-sidebar" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <div className="adm-brand">
        <div className="adm-brand-name">CENTRICO</div>
        <div className="adm-brand-sub">Administration</div>
      </div>
      <nav className="adm-nav">
        {NAV.filter(([, , roles]) => roles.includes(role)).map(([href, label]) => (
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
