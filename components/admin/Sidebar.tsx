'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const NAV: [string, string][] = [
  ['/admin', "Vue d'ensemble"],
  ['/admin/reservations', 'Réservations'],
  ['/admin/calendrier', 'Calendrier'],
  ['/admin/appartements', 'Appartements'],
  ['/admin/proprietes', 'Propriétés'],
  ['/admin/tarifs', 'Tarifs'],
  ['/admin/synchronisation', 'Synchronisation'],
  ['/admin/notifications', 'Notifications'],
  ['/admin/parametres', 'Paramètres'],
];

export default function Sidebar({ email, role }: { email: string; role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [badge, setBadge] = useState<{ pending: number; unread: number }>({ pending: 0, unread: 0 });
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
            {label}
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
        <div className="adm-user">{email}<br /><span className="adm-muted">{role}</span></div>
        <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={logout} disabled={busy}>
          {busy ? '…' : 'Déconnexion'}
        </button>
      </div>
    </aside>
  );
}
