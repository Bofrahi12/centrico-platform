'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  ErrorBox, Loading, PageHead, SuccessBox, apiFetch, fmtDate, useLoad,
} from '@/components/admin/shared';

interface Notif {
  id: number; reservation_id: number | null; reference: string | null;
  channel: string; event: string; recipient: string; subject: string;
  body: string; status: string; detail: string; read_at: string | null; created_at: string;
}
interface CenterData {
  pendingCount: number; unreadCount: number; alerts: Notif[]; recent: Notif[];
  syncFailures: { id: number; unit_name: string | null; channel: string; status: string; message: string; created_at: string }[];
  arrivalsTomorrow: { reference: string; check_in: string; unit_name: string; full_name: string; phone: string }[];
  departuresTomorrow: { reference: string; check_out: string; unit_name: string; full_name: string }[];
  whatsappQueue: { id: number; event: string; recipient: string; subject: string;
    body: string; created_at: string; reference: string | null }[];
  email: { smtpConfigured: boolean; queued: number; loggedOnly: number; sent: number; failed: number;
    adminAlertConfigured?: boolean; adminAlertSource?: string;
    adminWhatsAppConfigured?: boolean; adminWhatsAppSource?: string;
    adminWhatsAppApiConnected?: boolean };
}

const EVENT_LABEL: Record<string, string> = {
  new_request: 'Nouvelle demande', whatsapp_inquiry_registered: 'Demande WhatsApp enregistrée',
  approved: 'Approuvée', rejected: 'Refusée', cancelled: 'Annulée',
  pending_expired: 'Demande expirée', checked_in: 'Check-in', checked_out: 'Check-out',
  completed: 'Terminée', upcoming_arrival: 'Arrivée demain',
  admin_alert: 'Alerte admin — nouvelle demande',
  pre_arrival: 'Message pré-arrivée', post_stay_review: 'Demande d’avis post-séjour',
  follow_up_due: 'Relance client due',
  upcoming_departure: 'Départ demain', sync_failure: 'Échec de synchronisation', info: 'Info',
};
const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  sent: { label: 'Envoyé / affiché', cls: 'adm-badge-green' },
  queued: { label: 'En file SMTP', cls: 'adm-badge-amber' },
  logged_only: { label: 'Journalisé seulement — NON envoyé', cls: 'adm-badge-unverified' },
  failed: { label: 'Échec d’envoi', cls: 'adm-badge-red' },
};

export default function NotificationsPage() {
  const { data, error, loading, reload } = useLoad<CenterData>('/api/admin/notifications');
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  async function markRead(ids?: number[]) {
    setBusy(true); setFormError('');
    try {
      await apiFetch('/api/admin/notifications', {
        method: 'PATCH',
        body: JSON.stringify(ids ? { ids } : { markAllRead: true }),
      });
      await reload();
    } catch (e: any) { setFormError(e.message); }
    finally { setBusy(false); }
  }
  async function markManualSent(id: number) {
    setBusy(true); setFormError('');
    try {
      await apiFetch('/api/admin/notifications', {
        method: 'PATCH', body: JSON.stringify({ markManualSent: [id] }),
      });
      setMsg('Message marqué comme envoyé manuellement via WhatsApp.');
      await reload();
    } catch (e: any) { setFormError(e.message); }
    finally { setBusy(false); }
  }
  async function flush() {
    setBusy(true); setFormError(''); setMsg('');
    try {
      const out = await apiFetch<any>('/api/admin/notifications', { method: 'POST' });
      setMsg(out.smtpConfigured
        ? `Envoi SMTP terminé : ${out.sent} envoyé(s), ${out.failed} échec(s).`
        : 'SMTP non configuré : aucun e-mail envoyé (ils restent journalisés seulement).');
      await reload();
    } catch (e: any) { setFormError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHead title="Notifications" subtitle="Demandes en attente, alertes, arrivées/départs de demain, état réel des e-mails">
        <button className="adm-btn adm-btn-ghost" disabled={busy} onClick={() => markRead()}>
          Tout marquer comme lu
        </button>
        <button className="adm-btn adm-btn-bronze" disabled={busy} onClick={flush}>
          Envoyer les e-mails en file
        </button>
      </PageHead>
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />
      {loading && !data ? <Loading /> : data ? (
        <>
          <div className="adm-grid adm-grid-stats">
            <div className="adm-stat"><div className="adm-stat-label">Demandes en attente</div>
              <div className="adm-stat-value">{data.pendingCount}</div>
              <div className="adm-stat-note"><Link href="/admin/reservations">traiter</Link></div></div>
            <div className="adm-stat"><div className="adm-stat-label">Alertes non lues</div>
              <div className="adm-stat-value">{data.unreadCount}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Arrivées demain</div>
              <div className="adm-stat-value">{data.arrivalsTomorrow.length}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Départs demain</div>
              <div className="adm-stat-value">{data.departuresTomorrow.length}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Échecs sync (7 j)</div>
              <div className="adm-stat-value">{data.syncFailures.length}</div>
              <div className="adm-stat-note"><Link href="/admin/synchronisation">synchronisation</Link></div></div>
          </div>

          <div className={`adm-alert ${data.email.smtpConfigured ? 'adm-alert-info' : 'adm-alert-warn'}`}>
            <strong>E-mails :</strong>{' '}
            {data.email.smtpConfigured
              ? <>SMTP configuré — {data.email.sent} envoyé(s), {data.email.queued} en file, {data.email.failed} échec(s), {data.email.loggedOnly} ancien(s) journalisé(s) seulement.</>
              : <>SMTP <strong>non configuré</strong> — aucun e-mail ne part. {data.email.loggedOnly} message(s) journalisé(s) seulement, {data.email.sent} envoyé(s). Configurez l’hôte/utilisateur/expéditeur dans Paramètres et <span className="adm-mono">SMTP_PASSWORD</span> côté serveur.</>}
            {' '}<strong>Alertes nouvelle demande :</strong> e-mail admin{' '}
            {data.email.adminAlertConfigured ? 'configuré' : <strong>non configuré</strong>},
            WhatsApp admin {data.email.adminWhatsAppConfigured ? 'configuré (envoi manuel wa.me, aucune API connectée)' : <strong>non configuré</strong>}.
          </div>

          {(data.arrivalsTomorrow.length > 0 || data.departuresTomorrow.length > 0) && (
            <section className="adm-card">
              <h2>Demain</h2>
              <ul className="adm-timeline">
                {data.arrivalsTomorrow.map((r) => (
                  <li key={'a' + r.reference}>🛬 <strong>{r.full_name}</strong> arrive — {r.unit_name} ({r.phone}) · <span className="adm-mono">{r.reference}</span> · check-in 14:00–23:00, paiement à l’arrivée</li>
                ))}
                {data.departuresTomorrow.map((r) => (
                  <li key={'d' + r.reference}>🛫 <strong>{r.full_name}</strong> part — {r.unit_name} · <span className="adm-mono">{r.reference}</span> · check-out 08:00–12:00</li>
                ))}
              </ul>
            </section>
          )}


          <section className="adm-card">
            <h2>Messages WhatsApp à envoyer manuellement ({data.whatsappQueue.length})</h2>
            <p className="adm-muted">Aucune API WhatsApp Business n’est connectée : ces messages
              (pré-arrivée, demande d’avis…) sont <strong>préparés automatiquement mais jamais
              envoyés seuls</strong>. Ouvrez le lien, envoyez, puis marquez « envoyé ».</p>
            {data.whatsappQueue.length === 0 ? <p className="adm-empty">Aucun message en attente d’envoi manuel.</p> : (
              <div className="adm-table-wrap"><table className="adm-table">
                <thead><tr><th>Date</th><th>Type</th><th>Destinataire</th><th>Message prêt</th><th>Actions</th></tr></thead>
                <tbody>{data.whatsappQueue.map((n) => (
                  <tr key={n.id}>
                    <td className="adm-muted">{fmtDate(n.created_at)}</td>
                    <td>{EVENT_LABEL[n.event] ?? n.event}</td>
                    <td>{n.recipient}<div className="adm-muted adm-mono">{n.reference ?? ''}</div></td>
                    <td><strong>{n.subject}</strong><div className="adm-muted">{n.body}</div></td>
                    <td><div className="adm-actions">
                      {n.recipient.replace(/\D/g, '').length >= 8 ? (
                        <a className="adm-btn adm-btn-bronze adm-btn-sm" target="_blank" rel="noopener noreferrer"
                          href={`https://wa.me/${n.recipient.replace(/\D/g, '').replace(/^0/, '212')}?text=${encodeURIComponent(n.body)}`}>
                          Ouvrir WhatsApp</a>
                      ) : (
                        <span className="adm-muted">Numéro admin non configuré</span>
                      )}
                      <button className="adm-btn adm-btn-ghost adm-btn-sm" disabled={busy}
                        onClick={() => markManualSent(n.id)}>Marquer envoyé</button>
                    </div></td>
                  </tr>))}
                </tbody></table></div>
            )}
          </section>

          <section className="adm-card">
            <h2>Alertes</h2>
            {data.alerts.length === 0 ? <p className="adm-empty">Aucune alerte.</p> : (
              <div className="adm-table-wrap"><table className="adm-table">
                <thead><tr><th>Date</th><th>Événement</th><th>Message</th><th>Réf.</th><th></th></tr></thead>
                <tbody>{data.alerts.map((n) => (
                  <tr key={n.id} className={n.read_at ? '' : 'adm-row-warn'}>
                    <td className="adm-muted">{fmtDate(n.created_at)}</td>
                    <td><span className="adm-badge adm-badge-blue">{EVENT_LABEL[n.event] ?? n.event}</span></td>
                    <td className={n.read_at ? '' : 'adm-unread'}>
                      <strong>{n.subject}</strong><div className="adm-muted">{n.body}</div>
                    </td>
                    <td className="adm-mono">{n.reference ?? '—'}</td>
                    <td>{!n.read_at && (
                      <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={busy}
                        onClick={() => markRead([n.id])}>Marquer lu</button>)}
                    </td>
                  </tr>))}
                </tbody>
              </table></div>
            )}
          </section>

          <section className="adm-card">
            <h2>Journal complet (tous canaux)</h2>
            <p className="adm-muted">« Journalisé seulement » = enregistré ici, <strong>jamais envoyé</strong> au client. Seul « Envoyé » signifie que le serveur SMTP a accepté le message (ou, pour les alertes admin, qu’elle est affichée dans ce centre).</p>
            {data.recent.length === 0 ? <p className="adm-empty">Aucune notification.</p> : (
              <div className="adm-table-wrap"><table className="adm-table">
                <thead><tr><th>Date</th><th>Canal</th><th>Événement</th><th>Destinataire</th><th>Sujet</th><th>Statut réel</th></tr></thead>
                <tbody>{data.recent.map((n) => {
                  const st = STATUS_LABEL[n.status] ?? { label: n.status, cls: 'adm-badge-grey' };
                  return (
                    <tr key={n.id}>
                      <td className="adm-muted">{fmtDate(n.created_at)}</td>
                      <td>{n.channel === 'admin_dashboard' ? 'Admin' : n.channel}</td>
                      <td>{EVENT_LABEL[n.event] ?? n.event}</td>
                      <td className="adm-muted">{n.recipient}</td>
                      <td>{n.subject}<div className="adm-muted">{n.detail}</div></td>
                      <td><span className={`adm-badge ${st.cls}`}>{st.label}</span></td>
                    </tr>
                  );
                })}
                </tbody>
              </table></div>
            )}
          </section>
        </>
      ) : null}
    </>
  );
}
