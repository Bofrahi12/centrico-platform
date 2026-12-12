'use client';
import { FormEvent, useMemo, useState } from 'react';
import {
  ErrorBox, Field, Loading, PageHead, SuccessBox, apiFetch, fmtDate, useLoad,
} from '@/components/admin/shared';

interface CalData {
  units: { id: number; name: string; slug: string; property_name: string }[];
  reservations: { reference: string; unit_id: number; check_in: string; check_out: string; status: string; source: string; full_name: string }[];
  blocks: { id: number; unit_id: number; start_date: string; end_date: string; reason: string; note: string }[];
  external: { unit_id: number; channel: string; check_in: string; check_out: string; summary: string }[];
}
interface CellEntry { kind: string; label: string }

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const addDays = (dateStr: string, n: number) => {
  const d = new Date(dateStr + 'T12:00:00'); d.setDate(d.getDate() + n);
  return iso(d.getFullYear(), d.getMonth(), d.getDate());
};
const REASON_LABEL: Record<string, string> = {
  blocked: 'Bloqué', maintenance: 'Maintenance', manual_emergency: 'Blocage urgent',
};

export default function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const from = iso(year, month, 1);
  const to = iso(year, month, daysInMonth);
  const { data, error, loading, reload } = useLoad<CalData>(`/api/admin/calendar?from=${from}&to=${to}`);
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [detail, setDetail] = useState('');
  const [block, setBlock] = useState({ unitId: '', startDate: '', endDate: '', reason: 'blocked', note: '' });

  const cells = useMemo(() => {
    const map = new Map<string, CellEntry[]>();
    if (!data) return map;
    const push = (unitId: number, start: string, end: string, entry: CellEntry) => {
      // Half-open [start, end): the end day itself is free again.
      for (let d = start; d < end; d = addDays(d, 1)) {
        if (d < from || d > to) continue;
        const k = `${unitId}|${d}`;
        map.set(k, [...(map.get(k) ?? []), entry]);
      }
    };
    for (const r of data.reservations)
      push(r.unit_id, r.check_in, r.check_out, {
        kind: ['CONFIRMED','CHECKED_IN','CHECKED_OUT'].includes(r.status) ? 'confirmed' : 'pending',
        label: `${r.reference} — ${r.full_name} (${{ CONFIRMED: 'approuvée', CHECKED_IN: 'sur place', CHECKED_OUT: 'parti' }[r.status] ?? 'en attente'}) ${fmtDate(r.check_in)} → ${fmtDate(r.check_out)}`,
      });
    for (const e of data.external)
      push(e.unit_id, e.check_in, e.check_out, {
        kind: 'external',
        label: `Externe ${e.channel} ${fmtDate(e.check_in)} → ${fmtDate(e.check_out)}${e.summary ? ' — ' + e.summary : ''}`,
      });
    for (const b of data.blocks)
      push(b.unit_id, b.start_date, b.end_date, {
        kind: b.reason === 'maintenance' ? 'maintenance' : 'block',
        label: `${REASON_LABEL[b.reason] ?? b.reason} ${fmtDate(b.start_date)} → ${fmtDate(b.end_date)}${b.note ? ' — ' + b.note : ''}`,
      });
    return map;
  }, [data, from, to]);

  const conflictCount = useMemo(() => {
    let n = 0;
    cells.forEach((entries) => {
      const hard = entries.filter((e) => ['confirmed', 'external'].includes(e.kind));
      if (hard.length > 1 || (hard.length >= 1 && entries.some((e) => e.kind === 'block' || e.kind === 'maintenance'))) n++;
    });
    return n;
  }, [cells]);

  function moveMonth(delta: number) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear()); setMonth(d.getMonth());
  }
  const monthLabel = new Date(year, month, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const today = iso(now.getFullYear(), now.getMonth(), now.getDate());

  function cellClick(unitId: number, date: string, entries: CellEntry[]) {
    if (entries.length === 0) {
      setBlock({ unitId: String(unitId), startDate: date, endDate: addDays(date, 1), reason: 'blocked', note: '' });
      setDetail('');
      document.getElementById('adm-block-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      setDetail(entries.map((e) => e.label).join('  •  '));
    }
  }

  async function submitBlock(e: FormEvent) {
    e.preventDefault(); setFormError(''); setMsg('');
    try {
      await apiFetch('/api/admin/blocks', {
        method: 'POST',
        body: JSON.stringify({
          unitId: Number(block.unitId), startDate: block.startDate, endDate: block.endDate,
          reason: block.reason, note: block.note,
        }),
      });
      setMsg('Période bloquée enregistrée.');
      await reload();
    } catch (err: any) { setFormError(err.message); }
  }

  async function deleteBlock(id: number) {
    if (!window.confirm('Supprimer ce blocage ? Les dates redeviendront réservables.')) return;
    setFormError(''); setMsg('');
    try {
      await apiFetch(`/api/admin/blocks?id=${id}`, { method: 'DELETE' });
      setMsg('Blocage supprimé.');
      await reload();
    } catch (err: any) { setFormError(err.message); }
  }

  const unitName = (id: number) => data?.units.find((u) => u.id === id)?.name ?? `#${id}`;

  return (
    <>
      <PageHead title="Calendrier" subtitle="Occupation par appartement — cliquez une case libre pour bloquer des dates">
        <button className="adm-btn adm-btn-ghost" onClick={() => moveMonth(-1)}>← Mois précédent</button>
        <button className="adm-btn adm-btn-ghost" onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); }}>Aujourd'hui</button>
        <button className="adm-btn adm-btn-ghost" onClick={() => moveMonth(1)}>Mois suivant →</button>
      </PageHead>
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />
      {conflictCount > 0 && (
        <div className="adm-alert adm-alert-danger">
          <strong>{conflictCount} jour{conflictCount > 1 ? 's' : ''} en conflit</strong> ce mois-ci
          (cases rayées : réservation confirmée/externe qui se chevauchent ou recouvrent un blocage).
          Vérifiez avant d'accepter de nouvelles demandes sur ces dates.
        </div>
      )}
      {detail && <div className="adm-alert adm-alert-info">{detail}</div>}

      <section className="adm-card">
        <h2 style={{ textTransform: 'capitalize' }}>{monthLabel}</h2>
        <div className="adm-legend">
          <span><i className="adm-swatch adm-cal-confirmed" /> Confirmée</span>
          <span><i className="adm-swatch adm-cal-pending" /> En attente</span>
          <span><i className="adm-swatch adm-cal-external" /> Externe (Booking/Airbnb)</span>
          <span><i className="adm-swatch adm-cal-block" /> Bloqué</span>
          <span><i className="adm-swatch adm-cal-maintenance" /> Maintenance</span>
          <span><i className="adm-swatch adm-cal-conflict" /> Conflit</span>
        </div>
        {loading && !data ? <Loading /> : data ? (
          <div className="adm-cal-wrap"><table className="adm-cal">
            <thead><tr>
              <th style={{ textAlign: 'left', paddingLeft: 10 }}>Appartement</th>
              {Array.from({ length: daysInMonth }, (_, i) => {
                const dow = new Date(year, month, i + 1).getDay();
                return <th key={i} className={dow === 0 || dow === 6 ? 'adm-cal-weekend' : ''}>{i + 1}</th>;
              })}
            </tr></thead>
            <tbody>
              {data.units.map((u) => (
                <tr key={u.id}>
                  <td className="adm-cal-unit">{u.name}<div className="adm-muted">{u.property_name}</div></td>
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const date = iso(year, month, i + 1);
                    const entries = cells.get(`${u.id}|${date}`) ?? [];
                    const hard = entries.filter((e) => ['confirmed', 'external'].includes(e.kind));
                    const isConflict = hard.length > 1 ||
                      (hard.length >= 1 && entries.some((e) => e.kind === 'block' || e.kind === 'maintenance'));
                    const cls = isConflict ? 'adm-cal-conflict'
                      : entries.length ? `adm-cal-${entries[0].kind}` : '';
                    return (
                      <td key={date}
                        className={`adm-cal-day ${cls} ${date === today ? 'adm-cal-today' : ''}`}
                        title={entries.length ? entries.map((e) => e.label).join('\n') : `Libre le ${fmtDate(date)} — cliquer pour bloquer`}
                        onClick={() => cellClick(u.id, date, entries)}>
                        {isConflict ? '!' : entries.length ? '●' : ''}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {data.units.length === 0 && (
                <tr><td className="adm-cal-unit">Aucun appartement</td></tr>
              )}
            </tbody>
          </table></div>
        ) : null}
      </section>

      <section className="adm-card" id="adm-block-form">
        <h2>Bloquer des dates</h2>
        <form onSubmit={submitBlock}>
          <div className="adm-form-grid">
            <Field label="Appartement">
              <select className="adm-select" required value={block.unitId}
                onChange={(e) => setBlock({ ...block, unitId: e.target.value })}>
                <option value="">— Choisir —</option>
                {(data?.units ?? []).map((u) => (
                  <option key={u.id} value={u.id}>{u.property_name} — {u.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Début du blocage">
              <input className="adm-input" type="date" required value={block.startDate}
                onChange={(e) => setBlock({ ...block, startDate: e.target.value })} />
            </Field>
            <Field label="Fin (jour de réouverture)" hint="ce jour n'est pas bloqué">
              <input className="adm-input" type="date" required value={block.endDate}
                onChange={(e) => setBlock({ ...block, endDate: e.target.value })} />
            </Field>
            <Field label="Motif">
              <select className="adm-select" value={block.reason}
                onChange={(e) => setBlock({ ...block, reason: e.target.value })}>
                <option value="blocked">Bloqué</option>
                <option value="maintenance">Maintenance</option>
                <option value="manual_emergency">Blocage urgent</option>
              </select>
            </Field>
            <Field label="Note">
              <input className="adm-input" value={block.note}
                onChange={(e) => setBlock({ ...block, note: e.target.value })} />
            </Field>
          </div>
          <p style={{ marginTop: 14 }}><button className="adm-btn" type="submit">Bloquer ces dates</button></p>
        </form>

        {data && data.blocks.length > 0 && (
          <>
            <h2 style={{ marginTop: 22 }}>Blocages du mois</h2>
            <div className="adm-table-wrap"><table className="adm-table">
              <thead><tr><th>Appartement</th><th>Période</th><th>Motif</th><th>Note</th><th></th></tr></thead>
              <tbody>{data.blocks.map((b) => (
                <tr key={b.id}>
                  <td>{unitName(b.unit_id)}</td>
                  <td>{fmtDate(b.start_date)} → {fmtDate(b.end_date)}</td>
                  <td>{REASON_LABEL[b.reason] ?? b.reason}</td>
                  <td>{b.note || '—'}</td>
                  <td><button className="adm-btn adm-btn-sm adm-btn-danger" onClick={() => deleteBlock(b.id)}>Supprimer</button></td>
                </tr>))}
              </tbody>
            </table></div>
          </>
        )}
      </section>
    </>
  );
}
