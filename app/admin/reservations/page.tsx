'use client';
import { FormEvent, Fragment, Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Badge, ErrorBox, Field, Loading, PAY_STATUS, PageHead, RES_STATUS, SOURCE_LABEL,
  SuccessBox, apiFetch, fmtDate, fmtMad, reqInt,
} from '@/components/admin/shared';

interface Reservation {
  reference: string; unit_name: string; unit_slug?: string; property_name: string;
  full_name: string; phone: string; email: string | null;
  check_in: string; check_out: string; nights: number; adults: number; children: number;
  total_mad: number | null; status: string; status_label?: string; source: string;
  payment_status: string | null; paid_net_mad?: number; balance_due_mad?: number | null;
  special_requests: string | null; created_at: string; hold_expires_at?: string | null;
  alternative_unit_id?: number | null; alternative_offer_note?: string | null;
}
interface Detail {
  reservation: Reservation & { internal_notes: string; alternative_unit_name?: string | null;
    checked_in_at: string | null;
    checked_out_at: string | null; completed_at: string | null; cancelled_at: string | null };
  payment: { totalMad: number | null; paidNetMad: number; refundedMad: number;
    balanceDueMad: number | null; paymentStatus: string };
  history: { id: number; from_status: string | null; to_status: string; actor: string; note: string; created_at: string }[];
  payments: { id: number; amount_mad: number; kind: string; method: string; status: string;
    recorded_by: string | null; note: string; payment_date: string | null; created_at: string }[];
  notifications: { id: number; channel: string; event: string; recipient: string; subject: string;
    status: string; detail: string; created_at: string }[];
}
const METHOD_LABEL: Record<string, string> = {
  cash: 'Espèces', card: 'Carte', transfer: 'Virement', other: 'Autre',
  cash_at_arrival: "Espèces à l'arrivée", card_at_arrival: "Carte à l'arrivée",
  bank_transfer: 'Virement', online_future: 'En ligne (futur)',
};
interface UnitOpt { slug: string; name: string; property_name: string; verified: number; status: string }

type AdminLang = 'fr' | 'ar' | 'en' | 'es';
const MODAL_LABELS: Record<AdminLang, { title: string; confirm: string; cancel: string; note: string; total: string }> = {
  fr: { title: 'Confirmer l’action', confirm: 'Confirmer', cancel: 'Retour', note: 'Motif (optionnel, journalisé)', total: 'Nouveau total en Dirham marocain (MAD) (vide = à définir)' },
  ar: { title: 'تأكيد الإجراء', confirm: 'تأكيد', cancel: 'رجوع', note: 'السبب (اختياري، يُسجَّل)', total: 'المجموع الجديد بالدرهم المغربي (فارغ = يُحدَّد لاحقاً)' },
  en: { title: 'Confirm action', confirm: 'Confirm', cancel: 'Back', note: 'Reason (optional, logged)', total: 'New total in Moroccan Dirham (MAD) (empty = to be defined)' },
  es: { title: 'Confirmar la acción', confirm: 'Confirmar', cancel: 'Volver', note: 'Motivo (opcional, registrado)', total: 'Nuevo total en Dírham marroquí (MAD) (vacío = por definir)' },
};
interface PendingAction {
  r: Reservation; action: string; extra: Record<string, unknown>; text: string;
  mode: 'confirm' | 'note' | 'total'; danger: boolean;
}

function ReservationsInner() {
  const params = useSearchParams();
  const [status, setStatus] = useState(params.get('status') ?? '');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState<Reservation[]>([]);
  const [canDelete, setCanDelete] = useState(false);
  const [units, setUnits] = useState<UnitOpt[]>([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyRef, setBusyRef] = useState('');
  const [showManual, setShowManual] = useState(false);
  const [detailRef, setDetailRef] = useState('');
  const [detail, setDetail] = useState<Detail | null>(null);
  const [pay, setPay] = useState({ kind: 'payment', amount: '', method: 'cash', date: '', note: '' });
  const [notes, setNotes] = useState('');
  const [altSlug, setAltSlug] = useState('');
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [pendingNote, setPendingNote] = useState('');
  const [adminLang, setAdminLang] = useState<AdminLang>('fr');
  useEffect(() => {
    const saved = window.localStorage.getItem('centrico_admin_lang');
    if (saved === 'fr' || saved === 'ar' || saved === 'en' || saved === 'es') setAdminLang(saved);
  }, []);
  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPending(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pending]);

  async function openDetail(r: Reservation) {
    if (detailRef === r.reference) { setDetailRef(''); setDetail(null); return; }
    setDetailRef(r.reference); setDetail(null); setError('');
    try {
      const d = await apiFetch<Detail>(`/api/admin/reservations/${encodeURIComponent(r.reference)}`);
      setDetail(d); setNotes(d.reservation.internal_notes ?? ''); setAltSlug('');
      setPay({ kind: 'payment',
        amount: d.payment.balanceDueMad != null && d.payment.balanceDueMad > 0
          ? String(d.payment.balanceDueMad) : '',
        method: 'cash', date: new Date().toISOString().slice(0, 10), note: '' });
    } catch (e: any) { setError(e.message); }
  }
  async function refreshDetail(ref: string) {
    try {
      const d = await apiFetch<Detail>(`/api/admin/reservations/${encodeURIComponent(ref)}`);
      setDetail(d); setNotes(d.reservation.internal_notes ?? '');
    } catch { /* list reload already surfaced errors */ }
  }

  const query = useMemo(() => {
    const q = new URLSearchParams();
    if (status) q.set('status', status);
    if (search.trim()) q.set('search', search.trim());
    if (from) q.set('from', from);
    if (to) q.set('to', to);
    const s = q.toString();
    return '/api/admin/reservations' + (s ? '?' + s : '');
  }, [status, search, from, to]);

  async function load() {
    setLoading(true);
    try {
      const d = await apiFetch<{ reservations: Reservation[]; canDelete?: boolean }>(query);
      setRows(d.reservations); setCanDelete(!!d.canDelete); setError('');
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [query]);
  useEffect(() => {
    apiFetch<{ units: UnitOpt[] }>('/api/admin/units').then((d) => setUnits(d.units)).catch(() => {});
  }, []);

  async function act(r: Reservation, action: string, extra: Record<string, unknown> = {}, confirmText?: string) {
    if (confirmText) {
      setPending({ r, action, extra, text: confirmText, mode: 'confirm',
        danger: ['reject', 'cancel', 'no_show', 'record_refund'].includes(action) });
      setPendingNote('');
      return;
    }
    await doAct(r, action, extra);
  }

  async function doAct(r: Reservation, action: string, extra: Record<string, unknown> = {}) {
    setBusyRef(r.reference); setError(''); setMsg('');
    try {
      if (action === 'delete') {
        // Owner-only hard delete (test/cancelled/expired) — server re-checks
        // role, status and recorded payments; audit-logged before removal.
        await apiFetch(`/api/admin/reservations/${encodeURIComponent(r.reference)}`, {
          method: 'DELETE', body: JSON.stringify({ note: extra.note ?? '' }),
        });
        setMsg(`Réservation ${r.reference} supprimée définitivement.`);
        if (detailRef === r.reference) { setDetailRef(''); setDetail(null); }
        await load();
        return;
      }
      await apiFetch(`/api/admin/reservations/${encodeURIComponent(r.reference)}`, {
        method: 'PATCH', body: JSON.stringify({ action, ...extra }),
      });
      setMsg(`Réservation ${r.reference} mise à jour.`);
      await load();
      if (detailRef === r.reference) await refreshDetail(r.reference);
    } catch (e: any) { setError(e.message); }
    finally { setBusyRef(''); }
  }

  // Destructive/terminal decisions ask for an optional reason, stored in the
  // status history + audit log via the API `note` field. Cancel = abort.
  function actWithNote(r: Reservation, action: string, promptText: string) {
    setPending({ r, action, extra: {}, text: promptText, mode: 'note', danger: true });
    setPendingNote('');
  }

  async function confirmPending() {
    if (!pending) return;
    const { r, action, extra, mode } = pending;
    if (mode === 'total') {
      const v = pendingNote;
      const totalMad = v.trim() === '' ? null : Math.trunc(Number(v.replace(/\s/g, '')));
      if (totalMad !== null && (!Number.isFinite(totalMad) || totalMad < 0)) { setError('Total invalide.'); return; }
      setPending(null);
      await doAct(r, 'edit', { totalMad });
      return;
    }
    setPending(null);
    await doAct(r, action, mode === 'note' ? { ...extra, note: pendingNote.trim() } : extra);
  }

  async function submitPayment(r: Reservation) {
    const amount = Number(pay.amount.replace(/\s/g, ''));
    if (!Number.isFinite(amount) || amount <= 0) { setError('Montant invalide (entier > 0).'); return; }
    await act(r, pay.kind === 'refund' ? 'record_refund' : 'record_payment', {
      amountMad: Math.trunc(amount), method: pay.method,
      ...(pay.date ? { paymentDate: pay.date } : {}), note: pay.note,
    }, pay.kind === 'refund'
      ? `Rembourser ${Math.trunc(amount)} MAD pour ${r.reference} ?` : undefined);
  }
  function editTotal(r: Reservation) {
    setPending({ r, action: 'edit', extra: {}, mode: 'total', danger: false,
      text: `${MODAL_LABELS[adminLang].total} — ${r.reference}` });
    setPendingNote(r.total_mad != null ? String(r.total_mad) : '');
  }

  // Manual entry form
  const [m, setM] = useState({ unitSlug: '', checkIn: '', checkOut: '', adults: '2', children: '0',
    fullName: '', phone: '', email: '', specialRequests: '', source: 'whatsapp', confirmNow: false });
  const set = (k: keyof typeof m) => (e: any) =>
    setM({ ...m, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submitManual(e: FormEvent) {
    e.preventDefault(); setError(''); setMsg('');
    try {
      const out = await apiFetch<any>('/api/admin/reservations', {
        method: 'POST',
        body: JSON.stringify({
          unitSlug: m.unitSlug, checkIn: m.checkIn, checkOut: m.checkOut,
          adults: reqInt(m.adults, 1), children: reqInt(m.children, 0),
          fullName: m.fullName.trim(), phone: m.phone.trim(),
          email: m.email.trim() || undefined, specialRequests: m.specialRequests,
          source: m.source, confirmNow: m.confirmNow,
        }),
      });
      setMsg(out.duplicate
        ? `Demande déjà existante : ${out.reference} (aucun doublon créé).`
        : `Réservation ${out.reference} créée${m.confirmNow ? ' et confirmée' : ' (en attente de confirmation)'}.`);
      setShowManual(false);
      await load();
    } catch (err: any) { setError(err.message); }
  }

  return (
    <>
      <PageHead title="Réservations" subtitle="Demandes du site, WhatsApp et sur place — paiement à l'arrivée">
        <a className="adm-btn adm-btn-ghost" href="/api/admin/export">Exporter CSV</a>
        <button className="adm-btn adm-btn-bronze" onClick={() => setShowManual(!showManual)}>
          {showManual ? 'Fermer le formulaire' : '+ Réservation manuelle'}
        </button>
      </PageHead>
      <ErrorBox error={error} /><SuccessBox msg={msg} />

      {showManual && (
        <section className="adm-card">
          <h2>Nouvelle réservation manuelle (WhatsApp / sur place)</h2>
          <form onSubmit={submitManual}>
            <div className="adm-form-grid">
              <Field label="Appartement">
                <select className="adm-select" required value={m.unitSlug} onChange={set('unitSlug')}>
                  <option value="">— Choisir —</option>
                  {units.map((u) => (
                    <option key={u.slug} value={u.slug}>
                      {u.property_name} — {u.name}{u.verified ? '' : ' (à vérifier)'}{u.status !== 'active' ? ' (inactif)' : ''}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Arrivée"><input className="adm-input" type="date" required value={m.checkIn} onChange={set('checkIn')} /></Field>
              <Field label="Départ"><input className="adm-input" type="date" required value={m.checkOut} onChange={set('checkOut')} /></Field>
              <Field label="Adultes"><input className="adm-input" type="number" min={1} max={20} required value={m.adults} onChange={set('adults')} /></Field>
              <Field label="Enfants"><input className="adm-input" type="number" min={0} max={20} value={m.children} onChange={set('children')} /></Field>
              <Field label="Nom du client"><input className="adm-input" required value={m.fullName} onChange={set('fullName')} /></Field>
              <Field label="Téléphone / WhatsApp"><input className="adm-input" required value={m.phone} onChange={set('phone')} placeholder="+212…" /></Field>
              <Field label="E-mail" hint="optionnel"><input className="adm-input" type="email" value={m.email} onChange={set('email')} /></Field>
              <Field label="Source">
                <select className="adm-select" value={m.source} onChange={set('source')}>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="walk_in">Sur place</option>
                </select>
              </Field>
              <Field label="Demandes spéciales"><input className="adm-input" value={m.specialRequests} onChange={set('specialRequests')} /></Field>
              <label className="adm-check">
                <input type="checkbox" checked={m.confirmNow} onChange={set('confirmNow')} />
                Confirmer immédiatement
              </label>
            </div>
            <p className="adm-muted">La disponibilité est revérifiée à l'enregistrement : en cas de conflit, la création est refusée.</p>
            <button className="adm-btn" type="submit">Créer la réservation</button>
          </form>
        </section>
      )}

      <section className="adm-card">
        <div className="adm-filters">
          <Field label="Statut">
            <select className="adm-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Tous</option>
              {Object.entries(RES_STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
            </select>
          </Field>
          <Field label="Recherche" hint="nom, téléphone, réf.">
            <input className="adm-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher…" />
          </Field>
          <Field label="Séjour à partir du"><input className="adm-input" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="Séjour jusqu'au"><input className="adm-input" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
          <button className="adm-btn adm-btn-ghost" onClick={() => { setStatus(''); setSearch(''); setFrom(''); setTo(''); }}>
            Réinitialiser
          </button>
        </div>

        {loading ? <Loading /> : rows.length === 0 ? (
          <p className="adm-empty">Aucune réservation pour ces critères.</p>
        ) : (
          <div className="adm-table-wrap"><table className="adm-table adm-res-table">
            <thead><tr>
              <th>Référence</th><th>Client</th><th>Appartement</th><th>Séjour</th>
              <th>Pers.</th><th>Total</th><th>Statut</th><th>Paiement</th><th>Source</th><th>Actions</th>
            </tr></thead>
            <tbody>{rows.map((r) => {
              const busy = busyRef === r.reference;
              const open = ['PENDING_ADMIN_CONFIRMATION', 'ADMIN_REVIEW'].includes(r.status);
              return (
                <Fragment key={r.reference}>
                <tr>
                  <td className="adm-mono" data-label="Référence">{r.reference}<div className="adm-muted">{fmtDate(r.created_at)}</div></td>
                  <td data-label="Client"><strong>{r.full_name}</strong><div className="adm-muted">{r.phone}</div>
                    {r.email ? <div className="adm-muted">{r.email}</div> : null}
                    {r.special_requests ? <div className="adm-muted">« {r.special_requests} »</div> : null}</td>
                  <td data-label="Appartement">{r.unit_name}<div className="adm-muted">{r.property_name}</div></td>
                  <td data-label="Séjour">{fmtDate(r.check_in)} → {fmtDate(r.check_out)}<div className="adm-muted">{r.nights} nuit{r.nights > 1 ? 's' : ''}</div></td>
                  <td data-label="Pers.">{r.adults} ad.{r.children ? ` + ${r.children} enf.` : ''}</td>
                  <td data-label="Total">{r.total_mad == null ? <span className="adm-badge adm-badge-unverified">À définir</span> : fmtMad(r.total_mad)}</td>
                  <td data-label="Statut"><Badge map={RES_STATUS} value={r.status} />
                    {r.status === 'AWAITING_PAYMENT' && r.hold_expires_at
                      ? <div className="adm-muted">échéance paiement : {fmtDate(r.hold_expires_at)}</div> : null}
                    {r.alternative_unit_id
                      ? <div className="adm-muted">alternative proposée (voir détail)</div> : null}</td>
                  <td data-label="Paiement"><Badge map={PAY_STATUS} value={r.payment_status ?? 'unpaid'} />
                    {r.balance_due_mad != null && r.balance_due_mad > 0
                      ? <div className="adm-muted">reste {fmtMad(r.balance_due_mad)}</div> : null}
                    {r.paid_net_mad ? <div className="adm-muted">reçu {fmtMad(r.paid_net_mad)}</div> : null}
                    {['CONFIRMED', 'CHECKED_IN'].includes(r.status) && r.payment_status !== 'paid_at_arrival'
                      ? <div className="adm-muted">approuvée ≠ payée</div> : null}</td>
                  <td data-label="Source">{SOURCE_LABEL[r.source] ?? r.source}</td>
                  <td data-label="Actions"><div className="adm-actions">
                    <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={busy}
                      onClick={() => openDetail(r)}>
                      {detailRef === r.reference ? 'Fermer' : 'Détail / historique'}
                    </button>
                    {(open || r.status === 'AWAITING_PAYMENT') && <button className="adm-btn adm-btn-sm adm-btn-bronze" disabled={busy}
                      onClick={() => act(r, 'approve', {}, `Approuver la réservation ${r.reference} ?`)}>Approuver</button>}
                    {r.status === 'PENDING_ADMIN_CONFIRMATION' && <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={busy}
                      onClick={() => act(r, 'review')}>À examiner</button>}
                    {open && <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={busy}
                      onClick={() => act(r, 'awaiting_payment', {},
                        `Passer ${r.reference} en attente de paiement ? Les dates restent bloquées jusqu’à l’échéance de paiement.`)}>Attente paiement</button>}
                    {r.status === 'AWAITING_PAYMENT' && <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={busy}
                      onClick={() => act(r, 'back_to_pending', {},
                        `Remettre ${r.reference} en attente de confirmation admin (sortie d’attente de paiement) ?`)}>Retour en attente</button>}
                    {(open || r.status === 'AWAITING_PAYMENT') && <button className="adm-btn adm-btn-sm adm-btn-danger" disabled={busy}
                      onClick={() => actWithNote(r, 'reject', `Refuser la demande ${r.reference} ?`)}>Refuser</button>}
                    {r.status === 'CONFIRMED' && <button className="adm-btn adm-btn-sm adm-btn-bronze" disabled={busy}
                      onClick={() => act(r, 'check_in', {}, `Check-in de ${r.full_name} (${r.reference}) ? Le paiement reste à enregistrer séparément.`)}>Check-in</button>}
                    {r.status === 'CONFIRMED' && <button className="adm-btn adm-btn-sm adm-btn-danger" disabled={busy}
                      onClick={() => actWithNote(r, 'no_show',
                        `Marquer ${r.full_name} (${r.reference}) en no-show (client absent) ? Les dates seront libérées.`)}>No-show</button>}
                    {r.status === 'CHECKED_IN' && <button className="adm-btn adm-btn-sm adm-btn-bronze" disabled={busy}
                      onClick={() => act(r, 'check_out', {}, `Check-out de ${r.full_name} (${r.reference}) ?`)}>Check-out</button>}
                    {r.status === 'CHECKED_OUT' && <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={busy}
                      onClick={() => act(r, 'complete', {}, `Clôturer le séjour ${r.reference} (Completed) ?`)}>Clôturer</button>}
                    {(open || r.status === 'CONFIRMED' || r.status === 'AWAITING_PAYMENT') &&
                      <button className="adm-btn adm-btn-sm adm-btn-danger" disabled={busy}
                      onClick={() => actWithNote(r, 'cancel',
                        `Annuler la réservation ${r.reference} ? Les dates seront libérées.`)}>Annuler</button>}
                    {!['REJECTED', 'CANCELLED', 'EXPIRED', 'COMPLETED', 'NO_SHOW'].includes(r.status) &&
                      <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={busy}
                        onClick={() => editTotal(r)}>Modifier total</button>}
                    {canDelete && (['CANCELLED', 'EXPIRED', 'REJECTED'].includes(r.status) ||
                      (r.status === 'CHECKED_IN' && /test/i.test(r.full_name ?? ''))) &&
                      <button className="adm-btn adm-btn-sm adm-btn-danger" disabled={busy}
                        onClick={() => actWithNote(r, 'delete',
                          `Supprimer définitivement la réservation ${r.reference} (${r.full_name}) ? Action irréversible, réservée au propriétaire et journalisée.`)}>
                        Supprimer</button>}
                  </div></td>
                </tr>
                {detailRef === r.reference && (
                  <tr className="adm-res-detail-row"><td colSpan={10}>
                    {!detail ? <Loading /> : (
                      <div className="adm-detail">
                        <h3>Historique complet — {r.reference} · {detail.reservation.status_label}</h3>
                        <p className="adm-muted">
                          Total : {fmtMad(detail.payment.totalMad)} · Reçu (net) : {fmtMad(detail.payment.paidNetMad)}
                          {detail.payment.refundedMad ? ` · Remboursé : ${fmtMad(detail.payment.refundedMad)}` : ''}
                          {' '}· <strong>Reste à payer : {detail.payment.balanceDueMad == null ? 'à définir' : fmtMad(detail.payment.balanceDueMad)}</strong>
                          {' '}· <Badge map={PAY_STATUS} value={detail.payment.paymentStatus} />
                        </p>

                        <h3>Enregistrer un paiement / remboursement</h3>
                        <div className="adm-form-grid">
                          <Field label="Type">
                            <select className="adm-select" value={pay.kind}
                              onChange={(e) => setPay({ ...pay, kind: e.target.value })}>
                              <option value="payment">Paiement reçu</option>
                              <option value="refund">Remboursement</option>
                            </select>
                          </Field>
                          <Field label="Montant (Dirham marocain (MAD))">
                            <input className="adm-input" type="number" min={1} value={pay.amount}
                              onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
                          </Field>
                          <Field label="Méthode">
                            <select className="adm-select" value={pay.method}
                              onChange={(e) => setPay({ ...pay, method: e.target.value })}>
                              <option value="cash">Espèces</option>
                              <option value="card">Carte</option>
                              <option value="transfer">Virement</option>
                              <option value="other">Autre</option>
                            </select>
                          </Field>
                          <Field label="Date">
                            <input className="adm-input" type="date" value={pay.date}
                              onChange={(e) => setPay({ ...pay, date: e.target.value })} />
                          </Field>
                          <Field label="Note">
                            <input className="adm-input" value={pay.note}
                              onChange={(e) => setPay({ ...pay, note: e.target.value })} />
                          </Field>
                        </div>
                        <div className="adm-actions" style={{ marginTop: 10 }}>
                          <button className="adm-btn adm-btn-sm adm-btn-bronze" disabled={busy}
                            onClick={() => submitPayment(r)}>Enregistrer</button>
                          <span className="adm-muted">L’approbation / le check-in ne marquent jamais la réservation comme payée.</span>
                        </div>

                        {!['REJECTED', 'CANCELLED', 'EXPIRED', 'COMPLETED', 'NO_SHOW', 'CHECKED_IN', 'CHECKED_OUT']
                          .includes(detail.reservation.status) && (<>
                        <h3>Appartement alternatif</h3>
                        {detail.reservation.alternative_unit_id ? (
                          <p className="adm-muted">
                            Alternative proposée : <strong>{detail.reservation.alternative_unit_name
                              ?? `#${detail.reservation.alternative_unit_id}`}</strong>
                            {detail.reservation.alternative_offer_note
                              ? ` — « ${detail.reservation.alternative_offer_note} »` : ''}
                            {' '}En attente d’accord du client (WhatsApp/e-mail). L’acceptation
                            revérifie la disponibilité et déplace la réservation.
                          </p>
                        ) : (
                          <p className="adm-muted">Proposer un autre appartement pour les mêmes dates
                            (disponibilité et capacité revérifiées côté serveur ; la réservation
                            ne bouge qu’après accord du client).</p>
                        )}
                        <div className="adm-form-grid">
                          <Field label="Appartement alternatif">
                            <select className="adm-select" value={altSlug}
                              onChange={(e) => setAltSlug(e.target.value)}>
                              <option value="">— Choisir —</option>
                              {units.filter((u) => u.slug !== r.unit_slug && u.status === 'active')
                                .map((u) => (
                                  <option key={u.slug} value={u.slug}>
                                    {u.property_name} — {u.name}{u.verified ? '' : ' (à vérifier)'}
                                  </option>))}
                            </select>
                          </Field>
                        </div>
                        <div className="adm-actions" style={{ marginTop: 8 }}>
                          <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={busy || !altSlug}
                            onClick={() => act(r, 'offer_alternative', { alternativeUnitSlug: altSlug },
                              `Proposer cet appartement en alternative pour ${r.reference} ?`)}>
                            Proposer l’alternative</button>
                          {detail.reservation.alternative_unit_id ? (
                            <button className="adm-btn adm-btn-sm adm-btn-bronze" disabled={busy}
                              onClick={() => act(r, 'accept_alternative', {},
                                `Le client a accepté l’alternative pour ${r.reference} ? La réservation sera déplacée (prix à reconfirmer si différent).`)}>
                              Alternative acceptée par le client</button>
                          ) : null}
                        </div>
                        </>)}

                        <h3>Notes internes (admin uniquement — jamais visibles par le client)</h3>
                        <textarea className="adm-textarea" value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Notes internes…" />
                        <div className="adm-actions" style={{ marginTop: 8 }}>
                          <button className="adm-btn adm-btn-sm adm-btn-ghost" disabled={busy}
                            onClick={() => act(r, 'edit', { internalNotes: notes })}>Enregistrer les notes</button>
                        </div>

                        <h3>Paiements</h3>
                        {detail.payments.length === 0 ? <p className="adm-empty">Aucun paiement.</p> : (
                          <ul className="adm-timeline">{detail.payments.map((pm) => (
                            <li key={pm.id}>
                              {fmtDate(pm.payment_date ?? pm.created_at)} —{' '}
                              {pm.kind === 'due'
                                ? <>À payer à l’arrivée : {fmtMad(pm.amount_mad)} (pas encore reçu)</>
                                : pm.kind === 'refund'
                                  ? <>Remboursement : {fmtMad(pm.amount_mad)}</>
                                  : <>Reçu : {fmtMad(pm.amount_mad)}</>}
                              {' '}· {METHOD_LABEL[pm.method] ?? pm.method}
                              {pm.recorded_by ? ` · par ${pm.recorded_by}` : ''}
                              {pm.note ? ` · « ${pm.note} »` : ''}
                            </li>))}
                          </ul>
                        )}

                        <h3>Historique des statuts</h3>
                        <ul className="adm-timeline">{detail.history.map((h) => (
                          <li key={h.id}>{fmtDate(h.created_at)} —{' '}
                            {h.from_status ? `${RES_STATUS[h.from_status]?.label ?? h.from_status} → ` : ''}
                            <strong>{RES_STATUS[h.to_status]?.label ?? h.to_status}</strong>
                            {' '}· {h.actor}{h.note ? ` · ${h.note}` : ''}</li>))}
                        </ul>

                        <h3>Notifications</h3>
                        {detail.notifications.length === 0 ? <p className="adm-empty">Aucune notification.</p> : (
                          <ul className="adm-timeline">{detail.notifications.map((n) => (
                            <li key={n.id}>{fmtDate(n.created_at)} — {n.channel} · {n.event} · {n.subject}
                              {' '}· <strong>{n.status === 'logged_only' ? 'journalisé seulement (non envoyé)'
                                : n.status === 'queued' ? 'en file SMTP'
                                : n.status === 'sent' ? 'envoyé/affiché' : 'échec'}</strong>
                              {n.recipient ? ` · ${n.recipient}` : ''}</li>))}
                          </ul>
                        )}
                      </div>
                    )}
                  </td></tr>
                )}
                </Fragment>
              );
            })}</tbody>
          </table></div>
        )}
      </section>

      {pending && (
        <div className="adm-modal-overlay" onClick={() => setPending(null)}>
          <div className="adm-modal" role="dialog" aria-modal="true"
            aria-label={MODAL_LABELS[adminLang].title}
            dir={adminLang === 'ar' ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}>
            <h2>{MODAL_LABELS[adminLang].title}</h2>
            <p>{pending.text}</p>
            {pending.mode !== 'confirm' && (
              <Field label={pending.mode === 'note' ? MODAL_LABELS[adminLang].note : MODAL_LABELS[adminLang].total}>
                <input className="adm-input" autoFocus
                  type={pending.mode === 'total' ? 'number' : 'text'}
                  value={pendingNote} onChange={(e) => setPendingNote(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') confirmPending(); }} />
              </Field>
            )}
            <div className="adm-actions adm-modal-actions">
              <button className="adm-btn adm-btn-ghost" onClick={() => setPending(null)}>
                {MODAL_LABELS[adminLang].cancel}
              </button>
              <button autoFocus={pending.mode === 'confirm'}
                className={`adm-btn ${pending.danger ? 'adm-btn-danger' : 'adm-btn-bronze'}`}
                disabled={busyRef === pending.r.reference}
                onClick={confirmPending}>
                {MODAL_LABELS[adminLang].confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function ReservationsPage() {
  return <Suspense fallback={<Loading />}><ReservationsInner /></Suspense>;
}
