'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  ErrorBox, Field, Loading, PageHead, SuccessBox, apiFetch, fmtDate, useLoad,
} from '@/components/admin/shared';

interface ChannelStatus {
  channel: string; configured: boolean; url: string | null;
  lastSyncAt: string | null; lastStatus: string | null;
  lastImported: number | null; lastError: string | null; lastMessage: string | null;
}
interface SyncUnit {
  id: number; name: string; property_name: string; connected: boolean;
  ical_booking_url: string | null; ical_airbnb_url: string | null;
  ical_import_url: string | null; ical_export_token: string;
  channels: ChannelStatus[];
}
interface SyncData {
  connected: { booking_com: boolean; airbnb: boolean };
  units: SyncUnit[];
  conflicts: { external_id: number; channel: string; ext_check_in: string; ext_check_out: string;
    unit_name: string; reference: string; check_in: string; check_out: string; status: string }[];
  logs: { id: number; unit_name: string | null; channel: string; direction: string;
    status: string; imported_count: number; message: string; created_at: string }[];
  externalReservations: { id: number; unit_name: string; channel: string; check_in: string;
    check_out: string; summary: string; imported_at: string }[];
  channels: { id: number; name: string; sync_method: string; status: string }[];
}
interface SyncResult { unitId: number; ok: boolean; imported?: number; conflicts?: string[]; error?: string }

const LOG_BADGE: Record<string, string> = {
  success: 'adm-badge-green', failed: 'adm-badge-red', conflict: 'adm-badge-amber',
};
const LOG_LABEL: Record<string, string> = { success: 'Réussie', failed: 'Échec', conflict: 'Conflit' };
const CHANNEL_LABEL: Record<string, string> = {
  booking_com: 'Booking.com', airbnb: 'Airbnb', other: 'Autre / générique',
};

export default function SyncPage() {
  const { data, error, loading, reload } = useLoad<SyncData>('/api/admin/sync');
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState('');
  const [urls, setUrls] = useState<Record<string, string>>({});

  async function runSync(unitId?: number) {
    setBusy(unitId ? String(unitId) : 'all'); setFormError(''); setMsg('');
    try {
      const out = await apiFetch<{ results: SyncResult[] }>('/api/admin/sync', {
        method: 'POST', body: JSON.stringify(unitId ? { unitId } : {}),
      });
      const name = (id: number) => data?.units.find((u) => u.id === id)?.name ?? `#${id}`;
      if (out.results.length === 0) {
        setMsg("Aucun appartement n'a d'URL iCal configurée : Booking.com et Airbnb ne sont pas connectés, rien à synchroniser.");
      } else {
        setMsg(out.results.map((r) => r.ok
          ? `${name(r.unitId)} : ${r.imported ?? 0} date(s) externe(s) importée(s)${r.conflicts?.length ? `, ${r.conflicts.length} conflit(s) !` : ''}`
          : `${name(r.unitId)} : échec${r.error ? ' — ' + r.error : ''}`).join(' · '));
      }
      await reload();
    } catch (err: any) { setFormError(err.message); }
    finally { setBusy(''); }
  }

  async function saveUrls(u: SyncUnit) {
    setBusy('save' + u.id); setFormError(''); setMsg('');
    try {
      await apiFetch(`/api/admin/units/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          icalBookingUrl: (urls[`${u.id}:booking`] ?? u.ical_booking_url ?? '').trim(),
          icalAirbnbUrl: (urls[`${u.id}:airbnb`] ?? u.ical_airbnb_url ?? '').trim(),
        }),
      });
      setMsg(`URLs iCal de « ${u.name} » enregistrées. Lancez une synchronisation pour importer les dates.`);
      await reload();
    } catch (err: any) { setFormError(err.message); }
    finally { setBusy(''); }
  }

  const unitList = data?.units ?? [];
  const configuredCount = unitList.filter((u) => u.connected).length;

  return (
    <>
      <PageHead title="Synchronisation" subtitle="Calendriers Booking.com / Airbnb via iCal, par appartement">
        <button className="adm-btn adm-btn-bronze" disabled={!!busy} onClick={() => runSync()}>
          {busy === 'all' ? 'Synchronisation…' : 'Tout synchroniser'}
        </button>
      </PageHead>
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />

      {data && (!data.connected.booking_com || !data.connected.airbnb) && (
        <div className="adm-alert adm-alert-danger">
          <strong>État réel de connexion :</strong>{' '}
          Booking.com : {data.connected.booking_com ? 'au moins une URL configurée' : <strong>NON connecté</strong>} ·{' '}
          Airbnb : {data.connected.airbnb ? 'au moins une URL configurée' : <strong>NON connecté</strong>}.
          Tant qu’aucune URL d’export iCal n’est collée ci-dessous, aucune date Booking/Airbnb
          n’est importée et aucun blocage automatique n’existe entre les plateformes.
        </div>
      )}

      <div className="adm-alert adm-alert-warn">
        <strong>À savoir, en toute honnêteté :</strong> la synchronisation iCal n’est{' '}
        <strong>pas en temps réel</strong>. Booking.com et Airbnb mettent leurs calendriers à jour
        avec un délai (souvent quelques heures) et ne transmettent que les <strong>dates bloquées</strong>,
        pas le nom du client ni le prix. Un risque de double réservation subsiste donc entre deux
        synchronisations : vérifiez le calendrier avant de confirmer une demande sur des dates proches.
        Pour une synchronisation instantanée et complète, il faudra un <strong>channel manager</strong>{' '}
        (service payant type Lodgify, Smoobu, Hostaway) — c’est l’évolution prévue, pas l’état actuel.
      </div>

      <section className="adm-card">
        <h2>État par appartement ({configuredCount}/{unitList.length} avec au moins un import configuré)</h2>
        {loading && !data ? <Loading /> : unitList.length === 0 ? (
          <p className="adm-empty">Aucun appartement.</p>
        ) : unitList.map((u) => (
          <div key={u.id} className="adm-detail">
            <h3>{u.name} <span className="adm-muted">· {u.property_name}</span>{' '}
              {u.connected
                ? <span className="adm-badge adm-badge-green">Import configuré</span>
                : <span className="adm-badge adm-badge-unverified">Non connecté</span>}
            </h3>
            <div className="adm-form-grid">
              <Field label="URL iCal Booking.com" hint="export calendrier Booking, vide = non connecté">
                <input className="adm-input" type="url"
                  value={urls[`${u.id}:booking`] ?? u.ical_booking_url ?? ''}
                  onChange={(e) => setUrls({ ...urls, [`${u.id}:booking`]: e.target.value })}
                  placeholder="https://ical.booking.com/…" />
              </Field>
              <Field label="URL iCal Airbnb" hint="export calendrier Airbnb, vide = non connecté">
                <input className="adm-input" type="url"
                  value={urls[`${u.id}:airbnb`] ?? u.ical_airbnb_url ?? ''}
                  onChange={(e) => setUrls({ ...urls, [`${u.id}:airbnb`]: e.target.value })}
                  placeholder="https://www.airbnb.com/calendar/ical/…" />
              </Field>
            </div>
            <div className="adm-actions" style={{ marginTop: 10 }}>
              <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={!!busy}
                onClick={() => saveUrls(u)}>
                {busy === 'save' + u.id ? '…' : 'Enregistrer les URLs'}
              </button>
              <button className="adm-btn adm-btn-sm adm-btn-bronze"
                disabled={!!busy || !u.connected}
                title={u.connected ? '' : "Aucune URL d'import configurée"}
                onClick={() => runSync(u.id)}>
                {busy === String(u.id) ? '…' : 'Synchroniser cet appartement'}
              </button>
              <span className="adm-muted">
                Export (ici → Booking/Airbnb) : <span className="adm-mono">/api/ical/{u.ical_export_token}.ics</span>{' '}
                <button type="button" className="adm-btn adm-btn-sm adm-btn-ghost"
                  onClick={() => {
                    navigator.clipboard?.writeText(`${window.location.origin}/api/ical/${u.ical_export_token}.ics`);
                    setMsg("Lien d'export iCal copié.");
                  }}>Copier</button>
              </span>
            </div>
            <ul className="adm-timeline" style={{ marginTop: 10 }}>
              {u.channels.filter((c) => c.channel !== 'other' || c.configured).map((c) => (
                <li key={c.channel}>
                  <strong>{CHANNEL_LABEL[c.channel] ?? c.channel}</strong> :{' '}
                  {c.configured
                    ? <span className="adm-badge adm-badge-green">Configuré</span>
                    : <span className="adm-badge adm-badge-unverified">Non connecté</span>}
                  {c.lastSyncAt
                    ? <> · dernière sync {fmtDate(c.lastSyncAt)} —{' '}
                        <span className={`adm-badge ${LOG_BADGE[c.lastStatus ?? ''] ?? 'adm-badge-grey'}`}>
                          {LOG_LABEL[c.lastStatus ?? ''] ?? c.lastStatus}
                        </span>
                        {c.lastImported != null ? ` · ${c.lastImported} importée(s)` : ''}
                        {c.lastError ? <div className="adm-muted">Erreur : {c.lastError}</div> : null}
                        {!c.lastError && c.lastMessage ? <div className="adm-muted">{c.lastMessage}</div> : null}
                      </>
                    : ' · jamais synchronisé'}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {data && data.channels.length > 0 && (
          <p className="adm-muted" style={{ marginTop: 12 }}>
            Canaux : {data.channels.map((c) =>
              `${CHANNEL_LABEL[c.name] ?? c.name} (${c.sync_method}, ${c.status})`).join(' · ')}
            {' '}· Détails des appartements : <Link href="/admin/appartements">Appartements</Link>
          </p>
        )}
      </section>

      <section className="adm-card">
        <h2>Conflits détectés ({data?.conflicts.length ?? 0})</h2>
        {!data || data.conflicts.length === 0 ? (
          <p className="adm-empty">Aucun chevauchement entre dates externes importées et réservations directes approuvées/sur place.</p>
        ) : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th>Appartement</th><th>Canal externe</th><th>Dates externes</th><th>Réservation directe</th><th>Dates directes</th></tr></thead>
            <tbody>{data.conflicts.map((c) => (
              <tr key={c.external_id + c.reference} className="adm-row-danger">
                <td>{c.unit_name}</td>
                <td><span className="adm-badge adm-badge-blue">{CHANNEL_LABEL[c.channel] ?? c.channel}</span></td>
                <td>{fmtDate(c.ext_check_in)} → {fmtDate(c.ext_check_out)}</td>
                <td className="adm-mono">{c.reference} ({c.status})</td>
                <td>{fmtDate(c.check_in)} → {fmtDate(c.check_out)}</td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </section>

      <section className="adm-card">
        <h2>Réservations externes importées</h2>
        {loading && !data ? <Loading /> : !data || data.externalReservations.length === 0 ? (
          <p className="adm-empty">Aucune réservation externe importée pour le moment.</p>
        ) : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th>Appartement</th><th>Canal</th><th>Séjour</th><th>Détail iCal</th><th>Importée le</th></tr></thead>
            <tbody>{data.externalReservations.map((r) => (
              <tr key={r.id}>
                <td>{r.unit_name}</td>
                <td><span className="adm-badge adm-badge-blue">{CHANNEL_LABEL[r.channel] ?? r.channel}</span></td>
                <td>{fmtDate(r.check_in)} → {fmtDate(r.check_out)}</td>
                <td className="adm-muted">{r.summary || '—'}</td>
                <td className="adm-muted">{fmtDate(r.imported_at)}</td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </section>

      <section className="adm-card">
        <h2>Journal de synchronisation</h2>
        {loading && !data ? <Loading /> : !data || data.logs.length === 0 ? (
          <p className="adm-empty">Aucune synchronisation enregistrée.</p>
        ) : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th>Date</th><th>Appartement</th><th>Canal</th><th>Sens</th>
              <th>Statut</th><th>Importées</th><th>Message</th></tr></thead>
            <tbody>{data.logs.map((l) => (
              <tr key={l.id} className={l.status === 'failed' ? 'adm-row-danger' : l.status === 'conflict' ? 'adm-row-warn' : ''}>
                <td className="adm-muted">{fmtDate(l.created_at)}</td>
                <td>{l.unit_name ?? '—'}</td>
                <td>{CHANNEL_LABEL[l.channel] ?? l.channel ?? '—'}</td>
                <td>{l.direction === 'import' ? 'Import' : 'Export'}</td>
                <td><span className={`adm-badge ${LOG_BADGE[l.status] ?? 'adm-badge-grey'}`}>
                  {LOG_LABEL[l.status] ?? l.status}</span></td>
                <td>{l.imported_count}</td>
                <td className="adm-muted">{l.message || '—'}</td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </section>
    </>
  );
}
