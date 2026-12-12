'use client';
import { FormEvent, useState } from 'react';
import {
  ErrorBox, Field, Loading, PageHead, SuccessBox, UnverifiedBadge, VerifiedBadge,
  apiFetch, useLoad,
} from '@/components/admin/shared';

interface Property {
  id: number; slug: string; name: string; address: string; city: string;
  postal_code: string | null; description: string; facilities: string;
  photo: string | null; status: string; verified: number;
}

function parseFacilities(raw: string): string[] {
  try { const v = JSON.parse(raw || '[]'); return Array.isArray(v) ? v.map(String) : []; }
  catch { return []; }
}

export default function PropertiesPage() {
  const { data, error, loading, reload } = useLoad<{ properties: Property[] }>('/api/admin/properties');
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [editing, setEditing] = useState<Property | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  const [verified, setVerified] = useState(false);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  function startEdit(p: Property) {
    setEditing(p); setShowAdd(false); setFormError(''); setVerified(!!p.verified);
    setF({ name: p.name, address: p.address, postalCode: p.postal_code ?? '',
      description: p.description ?? '', facilities: parseFacilities(p.facilities).join(', '),
      photo: p.photo ?? '', status: p.status });
    setTimeout(() => document.getElementById('adm-prop-form')?.scrollIntoView({ behavior: 'smooth' }), 50);
  }
  function startAdd() {
    setEditing(null); setShowAdd(true); setFormError('');
    setF({ slug: '', name: '', address: '', city: 'Tanger', postalCode: '', description: '', facilities: '', photo: '' });
  }

  async function submit(e: FormEvent) {
    e.preventDefault(); setFormError(''); setMsg('');
    const facilities = (f.facilities ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    try {
      if (editing) {
        await apiFetch(`/api/admin/properties/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: f.name.trim(), address: f.address.trim(),
            postalCode: f.postalCode.trim() || null, description: f.description,
            facilities, photo: f.photo.trim() || undefined,
            status: f.status, verified,
          }),
        });
        setMsg(`Propriété « ${f.name} » mise à jour.`);
        setEditing(null);
      } else {
        await apiFetch('/api/admin/properties', {
          method: 'POST',
          body: JSON.stringify({
            slug: f.slug.trim(), name: f.name.trim(), address: f.address.trim(),
            city: f.city.trim() || 'Tanger',
            postalCode: f.postalCode.trim() || undefined, description: f.description,
            facilities, photo: f.photo.trim() || undefined,
          }),
        });
        setMsg(`Propriété « ${f.name} » créée.`);
        setShowAdd(false);
      }
      await reload();
    } catch (err: any) { setFormError(err.message); }
  }

  const properties = data?.properties ?? [];
  return (
    <>
      <PageHead title="Propriétés" subtitle="Résidences Centrico (Idrissia, Bendiban…)">
        <button className="adm-btn adm-btn-bronze" onClick={startAdd}>+ Ajouter une propriété</button>
      </PageHead>
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />

      <section className="adm-card">
        {loading && !data ? <Loading /> : properties.length === 0 ? (
          <p className="adm-empty">Aucune propriété.</p>
        ) : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th>Propriété</th><th>Adresse</th><th>Équipements</th><th>Statut</th><th>Vérification</th><th>Actions</th></tr></thead>
            <tbody>{properties.map((p) => (
              <tr key={p.id} className={!p.verified ? 'adm-row-warn' : ''}>
                <td><strong>{p.name}</strong><div className="adm-muted adm-mono">{p.slug}</div></td>
                <td>{p.address}<div className="adm-muted">{p.city}{p.postal_code ? ` ${p.postal_code}` : ''}</div></td>
                <td>{parseFacilities(p.facilities).join(', ') || '—'}</td>
                <td>{p.status === 'active'
                  ? <span className="adm-badge adm-badge-green">Active</span>
                  : <span className="adm-badge adm-badge-grey">Inactive</span>}</td>
                <td>{p.verified ? <VerifiedBadge /> : <UnverifiedBadge />}</td>
                <td><button className="adm-btn adm-btn-sm adm-btn-ghost" onClick={() => startEdit(p)}>Modifier</button></td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </section>

      {(editing || showAdd) && (
        <section className="adm-card" id="adm-prop-form">
          <h2>{editing ? `Modifier : ${editing.name}` : 'Nouvelle propriété'}</h2>
          <form onSubmit={submit}>
            <div className="adm-form-grid">
              {showAdd && (
                <Field label="Slug (URL)" hint="minuscules, chiffres, tirets">
                  <input className="adm-input" required pattern="[a-z0-9-]+" value={f.slug ?? ''} onChange={set('slug')} placeholder="centrico-3" />
                </Field>
              )}
              <Field label="Nom"><input className="adm-input" required value={f.name ?? ''} onChange={set('name')} /></Field>
              <Field label="Adresse"><input className="adm-input" required value={f.address ?? ''} onChange={set('address')} /></Field>
              {showAdd && <Field label="Ville"><input className="adm-input" value={f.city ?? ''} onChange={set('city')} /></Field>}
              <Field label="Code postal"><input className="adm-input" value={f.postalCode ?? ''} onChange={set('postalCode')} /></Field>
              <Field label="Photo (URL)"><input className="adm-input" value={f.photo ?? ''} onChange={set('photo')} placeholder="/media/…" /></Field>
              {editing && (
                <Field label="Statut">
                  <select className="adm-select" value={f.status ?? 'active'} onChange={set('status')}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </Field>
              )}
            </div>
            <div style={{ marginTop: 13, display: 'grid', gap: 13 }}>
              <Field label="Équipements" hint="séparés par des virgules">
                <input className="adm-input" value={f.facilities ?? ''} onChange={set('facilities')}
                  placeholder="Piscine, Parking, Ascenseur, Climatisation" />
              </Field>
              <Field label="Description">
                <textarea className="adm-textarea" value={f.description ?? ''} onChange={set('description')} />
              </Field>
              {editing && (
                <label className="adm-check" style={{ paddingTop: 0 }}>
                  <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
                  Propriété vérifiée (adresse et informations contrôlées)
                </label>
              )}
            </div>
            <div className="adm-actions" style={{ marginTop: 16 }}>
              <button className="adm-btn adm-btn-bronze" type="submit">{editing ? 'Enregistrer' : 'Créer la propriété'}</button>
              <button className="adm-btn adm-btn-ghost" type="button"
                onClick={() => { setEditing(null); setShowAdd(false); }}>Annuler</button>
            </div>
          </form>
        </section>
      )}
    </>
  );
}
