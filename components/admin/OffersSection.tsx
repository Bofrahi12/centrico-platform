'use client';
import { FormEvent, useState } from 'react';
import {
  ErrorBox, Field, Loading, SuccessBox, apiFetch, fmtMad, optInt, useLoad,
} from '@/components/admin/shared';

// Promo codes + add-on services admin CRUD (integration 2026-12-12).
// Minimal by design: list, create, activate/deactivate. Prices and
// discounts are management-set — the catalogue ships empty and nothing
// is seeded. Mutations are manager+ (API enforces promos:mutate /
// addons:mutate); marketing/reception see read-only lists where their
// role allows reading at all.
interface Promo {
  id: number; code: string; description: string;
  discount_type: 'percent' | 'fixed'; discount_value: number;
  min_nights: number; max_uses: number | null; used_count: number;
  starts_on: string | null; ends_on: string | null; active: number;
}
interface Addon {
  id: number; slug: string; name: string; description: string;
  price_mad: number; price_unit: 'per_stay' | 'per_night' | 'per_guest';
  active: number;
}
const UNIT_LABEL: Record<string, string> = {
  per_stay: 'par séjour', per_night: 'par nuit', per_guest: 'par voyageur',
};

export function PromosSection() {
  const { data, error, loading, reload } =
    useLoad<{ promos: Promo[]; canMutate: boolean }>('/api/admin/promos');
  const [f, setF] = useState({ code: '', description: '', discountType: 'percent',
    discountValue: '', minNights: '1', maxUses: '', startsOn: '', endsOn: '' });
  const [msg, setMsg] = useState(''); const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function create(e: FormEvent) {
    e.preventDefault(); setMsg(''); setFormError(''); setBusy(true);
    try {
      await apiFetch('/api/admin/promos', { method: 'POST', body: JSON.stringify({
        code: f.code.trim(), description: f.description.trim(),
        discountType: f.discountType, discountValue: optInt(f.discountValue) ?? 0,
        minNights: optInt(f.minNights) ?? 1, maxUses: optInt(f.maxUses),
        startsOn: f.startsOn || null, endsOn: f.endsOn || null, active: true,
      }) });
      setMsg('Code promo créé.'); setF({ ...f, code: '', description: '', discountValue: '' });
      await reload();
    } catch (err: any) { setFormError(err.message); }
    finally { setBusy(false); }
  }
  async function toggle(p: Promo) {
    setMsg(''); setFormError('');
    try {
      await apiFetch('/api/admin/promos', { method: 'PATCH',
        body: JSON.stringify({ id: p.id, active: p.active !== 1 }) });
      await reload();
    } catch (err: any) { setFormError(err.message); }
  }

  return (
    <section className="adm-card" id="promos">
      <h2>Codes promo</h2>
      <p className="adm-muted">
        Une remise ne s’applique qu’à un total chiffré et vérifié ; sur un prix
        « à confirmer », le code est enregistré sans remise inventée.
        {data && !data.canMutate ? ' Votre rôle est en lecture seule ici.' : ''}
      </p>
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />
      {loading && !data ? <Loading /> : data ? (
        <>
          {data.promos.length === 0
            ? <p className="adm-empty">Aucun code promo (catalogue vide par défaut).</p>
            : (
              <div className="adm-table-wrap"><table className="adm-table">
                <thead><tr>
                  <th>Code</th><th>Remise</th><th>Conditions</th>
                  <th>Utilisations</th><th>Validité</th><th>État</th><th />
                </tr></thead>
                <tbody>{data.promos.map((p) => (
                  <tr key={p.id}>
                    <td className="adm-mono">{p.code}
                      {p.description ? <><br /><span className="adm-muted">{p.description}</span></> : null}</td>
                    <td>{p.discount_type === 'percent'
                      ? `${p.discount_value} %` : fmtMad(p.discount_value)}</td>
                    <td>min. {p.min_nights} nuit(s)</td>
                    <td>{p.used_count}{p.max_uses != null ? ` / ${p.max_uses}` : ''}</td>
                    <td>{p.starts_on ?? '—'} → {p.ends_on ?? '—'}</td>
                    <td><span className={`adm-badge ${p.active === 1 ? 'adm-badge-green' : 'adm-badge-grey'}`}>
                      {p.active === 1 ? 'Actif' : 'Inactif'}</span></td>
                    <td>{data.canMutate && (
                      <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm"
                        onClick={() => toggle(p)}>
                        {p.active === 1 ? 'Désactiver' : 'Activer'}
                      </button>)}</td>
                  </tr>))}
                </tbody>
              </table></div>
            )}
          {data.canMutate && (
            <form onSubmit={create} style={{ marginTop: 14 }}>
              <div className="adm-form-grid">
                <Field label="Code"><input className="adm-input" required minLength={3}
                  value={f.code} onChange={set('code')} placeholder="ETE2027" /></Field>
                <Field label="Description"><input className="adm-input"
                  value={f.description} onChange={set('description')} /></Field>
                <Field label="Type de remise">
                  <select className="adm-select" value={f.discountType} onChange={set('discountType')}>
                    <option value="percent">Pourcentage (%)</option>
                    <option value="fixed">Montant fixe (MAD)</option>
                  </select></Field>
                <Field label={f.discountType === 'percent' ? 'Remise (%)' : 'Remise (MAD)'}
                  hint={f.discountType === 'percent' ? '90 max' : undefined}>
                  <input className="adm-input" type="number" min={1} required
                    value={f.discountValue} onChange={set('discountValue')} /></Field>
                <Field label="Nuits minimum"><input className="adm-input" type="number" min={1}
                  value={f.minNights} onChange={set('minNights')} /></Field>
                <Field label="Utilisations max" hint="vide = illimité">
                  <input className="adm-input" type="number" min={1}
                    value={f.maxUses} onChange={set('maxUses')} /></Field>
                <Field label="Valable dès"><input className="adm-input" type="date"
                  value={f.startsOn} onChange={set('startsOn')} /></Field>
                <Field label="Valable jusqu’au"><input className="adm-input" type="date"
                  value={f.endsOn} onChange={set('endsOn')} /></Field>
              </div>
              <button className="adm-btn adm-btn-bronze" type="submit" disabled={busy}
                style={{ marginTop: 12 }}>
                {busy ? 'Création…' : 'Créer le code promo'}
              </button>
            </form>
          )}
        </>
      ) : null}
    </section>
  );
}

export function AddonsSection() {
  const { data, error, loading, reload } =
    useLoad<{ addons: Addon[]; canMutate: boolean }>('/api/admin/addons');
  const [f, setF] = useState({ slug: '', name: '', description: '',
    priceMad: '', priceUnit: 'per_stay' });
  const [msg, setMsg] = useState(''); const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function create(e: FormEvent) {
    e.preventDefault(); setMsg(''); setFormError(''); setBusy(true);
    try {
      await apiFetch('/api/admin/addons', { method: 'POST', body: JSON.stringify({
        slug: f.slug.trim().toLowerCase(), name: f.name.trim(),
        description: f.description.trim(), priceMad: optInt(f.priceMad) ?? -1,
        priceUnit: f.priceUnit, active: true,
      }) });
      setMsg('Service additionnel créé (visible dans le formulaire de réservation).');
      setF({ slug: '', name: '', description: '', priceMad: '', priceUnit: 'per_stay' });
      await reload();
    } catch (err: any) { setFormError(err.message); }
    finally { setBusy(false); }
  }
  async function toggle(a: Addon) {
    setMsg(''); setFormError('');
    try {
      await apiFetch('/api/admin/addons', { method: 'PATCH',
        body: JSON.stringify({ id: a.id, active: a.active !== 1 }) });
      await reload();
    } catch (err: any) { setFormError(err.message); }
  }

  return (
    <section className="adm-card" id="addons">
      <h2>Services additionnels</h2>
      <p className="adm-muted">
        Petit-déjeuner, transfert aéroport, lit bébé… Les services actifs
        apparaissent en cases à cocher dans le formulaire public ; les prix
        sont ceux que vous fixez ici — rien n’est pré-rempli.
        {data && !data.canMutate ? ' Votre rôle est en lecture seule ici.' : ''}
      </p>
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />
      {loading && !data ? <Loading /> : data ? (
        <>
          {data.addons.length === 0
            ? <p className="adm-empty">Aucun service additionnel (catalogue vide par défaut).</p>
            : (
              <div className="adm-table-wrap"><table className="adm-table">
                <thead><tr>
                  <th>Service</th><th>Prix</th><th>État</th><th />
                </tr></thead>
                <tbody>{data.addons.map((a) => (
                  <tr key={a.id}>
                    <td>{a.name} <span className="adm-mono adm-muted">{a.slug}</span>
                      {a.description ? <><br /><span className="adm-muted">{a.description}</span></> : null}</td>
                    <td>{fmtMad(a.price_mad)} {UNIT_LABEL[a.price_unit] ?? a.price_unit}</td>
                    <td><span className={`adm-badge ${a.active === 1 ? 'adm-badge-green' : 'adm-badge-grey'}`}>
                      {a.active === 1 ? 'Actif' : 'Inactif'}</span></td>
                    <td>{data.canMutate && (
                      <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm"
                        onClick={() => toggle(a)}>
                        {a.active === 1 ? 'Désactiver' : 'Activer'}
                      </button>)}</td>
                  </tr>))}
                </tbody>
              </table></div>
            )}
          {data.canMutate && (
            <form onSubmit={create} style={{ marginTop: 14 }}>
              <div className="adm-form-grid">
                <Field label="Nom"><input className="adm-input" required minLength={2}
                  value={f.name} onChange={set('name')} placeholder="Transfert aéroport" /></Field>
                <Field label="Identifiant (slug)" hint="minuscules, chiffres, tirets">
                  <input className="adm-input" required pattern="[a-z0-9-]+"
                    value={f.slug} onChange={set('slug')} placeholder="transfert-aeroport" /></Field>
                <Field label="Description"><input className="adm-input"
                  value={f.description} onChange={set('description')} /></Field>
                <Field label="Prix (MAD)"><input className="adm-input" type="number" min={0} required
                  value={f.priceMad} onChange={set('priceMad')} /></Field>
                <Field label="Unité de prix">
                  <select className="adm-select" value={f.priceUnit} onChange={set('priceUnit')}>
                    <option value="per_stay">Par séjour</option>
                    <option value="per_night">Par nuit</option>
                    <option value="per_guest">Par voyageur</option>
                  </select></Field>
              </div>
              <button className="adm-btn adm-btn-bronze" type="submit" disabled={busy}
                style={{ marginTop: 12 }}>
                {busy ? 'Création…' : 'Créer le service'}
              </button>
            </form>
          )}
        </>
      ) : null}
    </section>
  );
}
