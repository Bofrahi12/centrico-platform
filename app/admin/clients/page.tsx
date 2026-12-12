'use client';
import { useMemo, useState } from 'react';
import {
  Badge, ErrorBox, Field, Loading, PageHead, RES_STATUS, SuccessBox,
  apiFetch, fmtDate, fmtMad, useLoad,
} from '@/components/admin/shared';

interface Client {
  phoneNorm: string; name: string; phone: string; email: string | null;
  bookings: number; confirmedStays: number; nights: number;
  totalMad: number | null; paidMad: number; lastCheckIn: string;
  nextCheckIn: string | null; returning: boolean; units: string[];
  profile: {
    display_name: string; email: string; language: string; preferences: string;
    internal_notes: string; tags: string; follow_up_at: string | null; follow_up_note: string;
  } | null;
  history: { reference: string; unit_name: string; check_in: string; check_out: string;
    nights: number; status: string; total_mad: number | null; source: string }[];
  communications: { id: number; channel: string; event: string; subject: string;
    status: string; created_at: string; reference: string | null }[];
}
interface Data { clients: Client[]; summary: { total: number; returning: number; followUpsDue: number } }

const waLink = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '').replace(/^0/, '212')}`;

export default function ClientsPage() {
  const { data, error, loading, reload } = useLoad<Data>('/api/admin/clients');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [draft, setDraft] = useState<Record<string, string>>({});

  const clients = useMemo(() => (data?.clients ?? []).filter((c) =>
    !q || `${c.name} ${c.phone} ${c.email ?? ''} ${c.profile?.tags ?? ''}`
      .toLowerCase().includes(q.toLowerCase())), [data, q]);

  function startEdit(c: Client) {
    setOpen(open === c.phoneNorm ? null : c.phoneNorm);
    setDraft({
      displayName: c.profile?.display_name ?? '', email: c.profile?.email ?? '',
      language: c.profile?.language ?? '', preferences: c.profile?.preferences ?? '',
      internalNotes: c.profile?.internal_notes ?? '', tags: c.profile?.tags ?? '',
      followUpAt: c.profile?.follow_up_at ?? '', followUpNote: c.profile?.follow_up_note ?? '',
    });
  }
  async function save(c: Client) {
    setFormError(''); setMsg('');
    try {
      await apiFetch('/api/admin/clients', {
        method: 'PATCH',
        body: JSON.stringify({ phoneNorm: c.phoneNorm, ...draft, followUpAt: draft.followUpAt || null }),
      });
      setMsg(`Profil de ${c.name} enregistré.`);
      await reload();
    } catch (e: any) { setFormError(e.message); }
  }

  return (
    <>
      <PageHead title="Clients (CRM)"
        subtitle="Profils construits depuis les réservations réelles — un client = un numéro de téléphone normalisé. Notes internes jamais publiques." />
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />
      {data && (
        <div className="adm-grid adm-grid-stats">
          <div className="adm-stat"><div className="adm-stat-label">Clients</div><div className="adm-stat-value">{data.summary.total}</div></div>
          <div className="adm-stat"><div className="adm-stat-label">Clients fidèles (≥2 séjours confirmés)</div><div className="adm-stat-value">{data.summary.returning}</div></div>
          <div className="adm-stat"><div className="adm-stat-label">Relances dues</div><div className="adm-stat-value">{data.summary.followUpsDue}</div></div>
        </div>
      )}
      <div className="adm-card">
        <Field label="Rechercher (nom, téléphone, e-mail, étiquette)">
          <input className="adm-input" value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
      </div>
      {loading && !data ? <Loading /> : clients.length === 0 ? (
        <p className="adm-empty">Aucun client pour l’instant — les profils apparaissent dès la première demande de réservation.</p>
      ) : clients.map((c) => (
        <section className="adm-card" key={c.phoneNorm}>
          <div className="adm-row-between">
            <div>
              <strong>{c.profile?.display_name || c.name}</strong>{' '}
              {c.returning && <span className="adm-badge adm-badge-green">Client fidèle</span>}{' '}
              {c.profile?.follow_up_at && (
                <span className="adm-badge adm-badge-amber">Relance : {fmtDate(c.profile.follow_up_at)}</span>)}
              <div className="adm-muted">
                {c.phone}{c.email ? ` · ${c.email}` : ''} · {c.bookings} demande(s),{' '}
                {c.confirmedStays} séjour(s) confirmé(s), {c.nights} nuit(s)
                {c.nextCheckIn ? ` · prochaine arrivée ${fmtDate(c.nextCheckIn)}` : ''}
              </div>
              <div className="adm-muted">
                Total connu : {fmtMad(c.totalMad)} · encaissé enregistré : {fmtMad(c.paidMad)}
                {c.units.length ? ` · ${c.units.join(', ')}` : ''}
                {c.profile?.tags ? ` · ${c.profile.tags}` : ''}
              </div>
            </div>
            <div className="adm-actions">
              <a className="adm-btn adm-btn-ghost adm-btn-sm" href={waLink(c.phone)}
                target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <button className="adm-btn adm-btn-bronze adm-btn-sm" onClick={() => startEdit(c)}>
                {open === c.phoneNorm ? 'Fermer' : 'Profil / historique'}
              </button>
            </div>
          </div>
          {open === c.phoneNorm && (
            <>
              <div className="adm-grid adm-grid-2">
                <Field label="Nom affiché"><input className="adm-input" value={draft.displayName ?? ''}
                  onChange={(e) => setDraft({ ...draft, displayName: e.target.value })} /></Field>
                <Field label="E-mail (profil)"><input className="adm-input" value={draft.email ?? ''}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></Field>
                <Field label="Langue préférée">
                  <select className="adm-input" value={draft.language ?? ''}
                    onChange={(e) => setDraft({ ...draft, language: e.target.value })}>
                    <option value="">—</option><option value="fr">Français</option>
                    <option value="ar">العربية</option><option value="en">English</option><option value="es">Español</option>
                  </select></Field>
                <Field label="Étiquettes"><input className="adm-input" value={draft.tags ?? ''}
                  onChange={(e) => setDraft({ ...draft, tags: e.target.value })} /></Field>
                <Field label="Préférences"><input className="adm-input" value={draft.preferences ?? ''}
                  onChange={(e) => setDraft({ ...draft, preferences: e.target.value })} /></Field>
                <Field label="Relance le"><input className="adm-input" type="date" value={draft.followUpAt ?? ''}
                  onChange={(e) => setDraft({ ...draft, followUpAt: e.target.value })} /></Field>
                <Field label="Objet de la relance"><input className="adm-input" value={draft.followUpNote ?? ''}
                  onChange={(e) => setDraft({ ...draft, followUpNote: e.target.value })} /></Field>
              </div>
              <Field label="Notes internes (jamais publiques)">
                <textarea className="adm-input" rows={3} value={draft.internalNotes ?? ''}
                  onChange={(e) => setDraft({ ...draft, internalNotes: e.target.value })} />
              </Field>
              <button className="adm-btn adm-btn-bronze" onClick={() => save(c)}>Enregistrer le profil</button>

              <h3>Historique des réservations</h3>
              <div className="adm-table-wrap"><table className="adm-table">
                <thead><tr><th>Réf.</th><th>Appartement</th><th>Séjour</th><th>Statut</th><th>Total</th><th>Source</th></tr></thead>
                <tbody>{c.history.map((h) => (
                  <tr key={h.reference}>
                    <td className="adm-mono">{h.reference}</td><td>{h.unit_name}</td>
                    <td>{fmtDate(h.check_in)} → {fmtDate(h.check_out)} ({h.nights} n.)</td>
                    <td><Badge map={RES_STATUS} value={h.status} /></td>
                    <td>{fmtMad(h.total_mad)}</td><td>{h.source}</td>
                  </tr>))}
                </tbody></table></div>

              <h3>Communications (journal)</h3>
              {c.communications.length === 0 ? <p className="adm-empty">Aucune communication journalisée.</p> : (
                <div className="adm-table-wrap"><table className="adm-table">
                  <thead><tr><th>Date</th><th>Canal</th><th>Objet</th><th>État réel</th></tr></thead>
                  <tbody>{c.communications.map((n) => (
                    <tr key={n.id}>
                      <td>{fmtDate(n.created_at.slice(0, 10))}</td><td>{n.channel}</td>
                      <td>{n.subject}</td>
                      <td>{n.status === 'logged_only' ? 'Journalisé — non envoyé' : n.status}</td>
                    </tr>))}
                  </tbody></table></div>
              )}
            </>
          )}
        </section>
      ))}
    </>
  );
}
