'use client';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import {
  ErrorBox, Field, Loading, PageHead, SuccessBox, UnverifiedBadge,
  apiFetch, fmtDate, fmtMad, optInt, reqInt, useLoad,
} from '@/components/admin/shared';

interface SeasonalPrice {
  id: number; unit_id: number; unit_name: string; label: string;
  start_date: string; end_date: string; nightly_price_mad: number;
  weekend_price_mad: number | null; min_stay: number | null; discount_percent: number;
}
interface UnitOpt { id: number; name: string; property_name: string; base_price_mad: number | null; price_verified: number }

export default function PricingPage() {
  const { data, error, loading, reload } = useLoad<{ seasonalPrices: SeasonalPrice[] }>('/api/admin/pricing');
  const units = useLoad<{ units: UnitOpt[] }>('/api/admin/units');
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [f, setF] = useState({ unitId: '', label: '', startDate: '', endDate: '',
    nightlyPriceMad: '', weekendPriceMad: '', minStay: '', discountPercent: '0' });
  const set = (k: keyof typeof f) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault(); setFormError(''); setMsg('');
    try {
      await apiFetch('/api/admin/pricing', {
        method: 'POST',
        body: JSON.stringify({
          unitId: Number(f.unitId), label: f.label.trim(),
          startDate: f.startDate, endDate: f.endDate,
          nightlyPriceMad: reqInt(f.nightlyPriceMad, 0),
          weekendPriceMad: optInt(f.weekendPriceMad),
          minStay: optInt(f.minStay),
          discountPercent: reqInt(f.discountPercent, 0),
        }),
      });
      setMsg('Tarif saisonnier ajouté.');
      setF({ ...f, label: '', nightlyPriceMad: '', weekendPriceMad: '', minStay: '', discountPercent: '0' });
      await reload();
    } catch (err: any) { setFormError(err.message); }
  }

  async function remove(p: SeasonalPrice) {
    if (!window.confirm(`Supprimer le tarif « ${p.label || 'saisonnier'} » de ${p.unit_name} (${fmtDate(p.start_date)} → ${fmtDate(p.end_date)}) ?`)) return;
    setFormError(''); setMsg('');
    try {
      await apiFetch(`/api/admin/pricing?id=${p.id}`, { method: 'DELETE' });
      setMsg('Tarif supprimé.');
      await reload();
    } catch (err: any) { setFormError(err.message); }
  }

  const prices = data?.seasonalPrices ?? [];
  return (
    <>
      <PageHead title="Tarifs" subtitle="Prix saisonniers par appartement" />
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />
      <div className="adm-alert adm-alert-info">
        Le <strong>prix de base</strong> de chaque appartement se modifie dans{' '}
        <Link href="/admin/appartements">Appartements</Link>. Les tarifs ci-dessous le remplacent
        pendant leur période (haute saison, fêtes…). Tant qu'un prix n'est pas marqué « vérifié »
        dans Appartements, il reste provisoire.
      </div>

      <section className="adm-card">
        <h2>Prix de base actuels</h2>
        {units.loading && !units.data ? <Loading /> : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th>Appartement</th><th>Propriété</th><th>Prix de base / nuit</th><th></th></tr></thead>
            <tbody>{(units.data?.units ?? []).map((u) => (
              <tr key={u.id}>
                <td><strong>{u.name}</strong></td><td>{u.property_name}</td>
                <td>{u.base_price_mad == null ? <UnverifiedBadge />
                  : <>{fmtMad(u.base_price_mad)}{!u.price_verified && <> <UnverifiedBadge /></>}</>}</td>
                <td><Link className="adm-btn adm-btn-sm adm-btn-ghost" href="/admin/appartements">Modifier</Link></td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </section>

      <section className="adm-card">
        <h2>Tarifs saisonniers</h2>
        {loading && !data ? <Loading /> : prices.length === 0 ? (
          <p className="adm-empty">Aucun tarif saisonnier : le prix de base s'applique toute l'année.</p>
        ) : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th>Appartement</th><th>Libellé</th><th>Période</th><th>Prix / nuit</th>
              <th>Week-end</th><th>Séjour min.</th><th>Remise</th><th></th></tr></thead>
            <tbody>{prices.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.unit_name}</strong></td>
                <td>{p.label || '—'}</td>
                <td>{fmtDate(p.start_date)} → {fmtDate(p.end_date)}</td>
                <td>{fmtMad(p.nightly_price_mad)}</td>
                <td>{p.weekend_price_mad != null ? fmtMad(p.weekend_price_mad) : '—'}</td>
                <td>{p.min_stay != null ? `${p.min_stay} nuit${p.min_stay > 1 ? 's' : ''}` : '—'}</td>
                <td>{p.discount_percent ? `−${p.discount_percent} %` : '—'}</td>
                <td><button className="adm-btn adm-btn-sm adm-btn-danger" onClick={() => remove(p)}>Supprimer</button></td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </section>

      <section className="adm-card">
        <h2>Ajouter un tarif saisonnier</h2>
        <form onSubmit={submit}>
          <div className="adm-form-grid">
            <Field label="Appartement">
              <select className="adm-select" required value={f.unitId} onChange={set('unitId')}>
                <option value="">— Choisir —</option>
                {(units.data?.units ?? []).map((u) => (
                  <option key={u.id} value={u.id}>{u.property_name} — {u.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Libellé"><input className="adm-input" value={f.label} onChange={set('label')} placeholder="Haute saison été" /></Field>
            <Field label="Début"><input className="adm-input" type="date" required value={f.startDate} onChange={set('startDate')} /></Field>
            <Field label="Fin"><input className="adm-input" type="date" required value={f.endDate} onChange={set('endDate')} /></Field>
            <Field label="Prix / nuit (MAD)"><input className="adm-input" type="number" min={0} required value={f.nightlyPriceMad} onChange={set('nightlyPriceMad')} /></Field>
            <Field label="Prix week-end (MAD)" hint="optionnel"><input className="adm-input" type="number" min={0} value={f.weekendPriceMad} onChange={set('weekendPriceMad')} /></Field>
            <Field label="Séjour minimum" hint="optionnel"><input className="adm-input" type="number" min={1} value={f.minStay} onChange={set('minStay')} /></Field>
            <Field label="Remise (%)"><input className="adm-input" type="number" min={0} max={90} value={f.discountPercent} onChange={set('discountPercent')} /></Field>
          </div>
          <p style={{ marginTop: 14 }}><button className="adm-btn adm-btn-bronze" type="submit">Ajouter le tarif</button></p>
        </form>
      </section>
    </>
  );
}
