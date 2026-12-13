'use client';
import { FormEvent, useState } from 'react';
import {
  ErrorBox, Field, Loading, PageHead, SuccessBox, UnverifiedBadge, VerifiedBadge,
  apiFetch, fmtMad, optInt, reqInt, useLoad,
} from '@/components/admin/shared';

interface UnitPhoto { id: number; url: string; alt: string; sort_order: number;
  mime_type: string | null; size_bytes: number | null; uploaded: number }
interface Unit {
  id: number; property_id: number; property_name: string; slug: string; name: string;
  description: string; capacity: number; bedrooms: number | null; beds: number | null;
  bathrooms: number | null; size_m2: number | null; base_price_mad: number | null;
  price_verified: number; min_stay: number; cleaning_fee_mad: number;
  status: string; verified: number; ical_import_url: string | null;
  ical_booking_url?: string | null; ical_airbnb_url?: string | null;
  audit_note?: string | null; booking_rating?: number | null; booking_reviews?: number | null;
  airbnb_rating?: number | null; airbnb_reviews?: number | null;
  airbnb_listing_id?: string | null; booking_ref?: string | null; booking_hotel_id?: string | null; ratings_checked_at?: string | null;
  photos?: UnitPhoto[];
  ical_export_token: string; photo: string | null;
}
interface Property { id: number; name: string }

const num = (v: number | null | undefined) => (v === null || v === undefined ? '' : String(v));

export default function UnitsPage() {
  const { data, error, loading, reload } = useLoad<{ units: Unit[]; detectedUnitsPending?: string }>('/api/admin/units');
  const props = useLoad<{ properties: Property[] }>('/api/admin/properties');
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [editing, setEditing] = useState<Unit | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  const [flags, setFlags] = useState({ verified: false, priceVerified: false });

  function startEdit(u: Unit) {
    setEditing(u); setShowAdd(false); setFormError('');
    setF({
      name: u.name, description: u.description ?? '', capacity: String(u.capacity),
      bedrooms: num(u.bedrooms), beds: num(u.beds), bathrooms: num(u.bathrooms),
      sizeM2: num(u.size_m2), basePriceMad: num(u.base_price_mad),
      minStay: String(u.min_stay), cleaningFeeMad: String(u.cleaning_fee_mad),
      icalImportUrl: u.ical_import_url ?? '',
      icalBookingUrl: u.ical_booking_url ?? '', icalAirbnbUrl: u.ical_airbnb_url ?? '',
      photoUrl: '',
    });
    setFlags({ verified: !!u.verified, priceVerified: !!u.price_verified });
    setTimeout(() => document.getElementById('adm-unit-form')?.scrollIntoView({ behavior: 'smooth' }), 50);
  }
  function startAdd() {
    setEditing(null); setShowAdd(true); setFormError('');
    setF({ propertyId: '', slug: '', name: '', description: '', capacity: '2', bedrooms: '',
      beds: '', bathrooms: '', sizeM2: '', basePriceMad: '', minStay: '1', cleaningFeeMad: '0', photoUrl: '' });
  }
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault(); setFormError(''); setMsg('');
    try {
      if (editing) {
        await apiFetch(`/api/admin/units/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: f.name.trim(), description: f.description,
            capacity: reqInt(f.capacity, 1),
            bedrooms: optInt(f.bedrooms), beds: optInt(f.beds),
            bathrooms: optInt(f.bathrooms), sizeM2: optInt(f.sizeM2),
            basePriceMad: optInt(f.basePriceMad),
            priceVerified: flags.priceVerified, verified: flags.verified,
            minStay: reqInt(f.minStay, 1), cleaningFeeMad: reqInt(f.cleaningFeeMad, 0),
            icalImportUrl: f.icalImportUrl.trim(),
            icalBookingUrl: (f.icalBookingUrl ?? '').trim(),
            icalAirbnbUrl: (f.icalAirbnbUrl ?? '').trim(),
            ...(f.photoUrl.trim() ? { photoUrl: f.photoUrl.trim() } : {}),
          }),
        });
        setMsg(`Appartement « ${f.name} » mis à jour.`);
        setEditing(null);
      } else {
        await apiFetch('/api/admin/units', {
          method: 'POST',
          body: JSON.stringify({
            propertyId: Number(f.propertyId), slug: f.slug.trim(), name: f.name.trim(),
            description: f.description, capacity: reqInt(f.capacity, 2),
            bedrooms: optInt(f.bedrooms), beds: optInt(f.beds),
            bathrooms: optInt(f.bathrooms), sizeM2: optInt(f.sizeM2),
            basePriceMad: optInt(f.basePriceMad),
            minStay: reqInt(f.minStay, 1), cleaningFeeMad: reqInt(f.cleaningFeeMad, 0),
            ...(f.photoUrl.trim() ? { photoUrl: f.photoUrl.trim() } : {}),
          }),
        });
        setMsg(`Appartement « ${f.name} » créé (non vérifié par défaut).`);
        setShowAdd(false);
      }
      await reload();
    } catch (err: any) { setFormError(err.message); }
  }

  async function toggleStatus(u: Unit) {
    const next = u.status === 'active' ? 'inactive' : 'active';
    if (!window.confirm(next === 'inactive'
      ? `Désactiver « ${u.name} » ? Il ne sera plus réservable sur le site.`
      : `Réactiver « ${u.name} » ?`)) return;
    setFormError(''); setMsg('');
    try {
      await apiFetch(`/api/admin/units/${u.id}`, { method: 'PATCH', body: JSON.stringify({ status: next }) });
      setMsg(`« ${u.name} » ${next === 'active' ? 'activé' : 'désactivé'}.`);
      await reload();
    } catch (err: any) { setFormError(err.message); }
  }

  const [photoBusy, setPhotoBusy] = useState(false);
  async function uploadPhoto(u: Unit, file: File) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFormError('Type non autorisé — JPEG, PNG ou WebP uniquement.'); return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Photo trop lourde (max 5 Mo).'); return;
    }
    setPhotoBusy(true); setFormError(''); setMsg('');
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      await apiFetch(`/api/admin/units/${u.id}/photos`, {
        method: 'POST',
        body: JSON.stringify({ mimeType: file.type, dataBase64, alt: u.name }),
      });
      setMsg('Photo ajoutée (stockée en base, servie via /api/photos).');
      await reload();
      const fresh = await apiFetch<{ units: Unit[] }>('/api/admin/units');
      const updated = fresh.units.find((x) => x.id === u.id);
      if (updated) setEditing(updated);
    } catch (err: any) { setFormError(err.message); }
    finally { setPhotoBusy(false); }
  }
  async function movePhoto(u: Unit, photoId: number, dir: -1 | 1) {
    const photos = [...(u.photos ?? [])].sort((a, b) => a.sort_order - b.sort_order);
    const i = photos.findIndex((ph) => ph.id === photoId);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= photos.length) return;
    [photos[i], photos[j]] = [photos[j], photos[i]];
    setPhotoBusy(true); setFormError('');
    try {
      await apiFetch(`/api/admin/units/${u.id}/photos`, {
        method: 'PATCH', body: JSON.stringify({ order: photos.map((ph) => ph.id) }),
      });
      await reload();
      const fresh = await apiFetch<{ units: Unit[] }>('/api/admin/units');
      const updated = fresh.units.find((x) => x.id === u.id);
      if (updated) setEditing(updated);
    } catch (err: any) { setFormError(err.message); }
    finally { setPhotoBusy(false); }
  }
  async function deletePhoto(u: Unit, photoId: number) {
    if (!window.confirm('Supprimer cette photo de la galerie ?')) return;
    setPhotoBusy(true); setFormError('');
    try {
      await apiFetch(`/api/admin/units/${u.id}/photos?photoId=${photoId}`, { method: 'DELETE' });
      setMsg('Photo supprimée.');
      await reload();
      const fresh = await apiFetch<{ units: Unit[] }>('/api/admin/units');
      const updated = fresh.units.find((x) => x.id === u.id);
      if (updated) setEditing(updated);
    } catch (err: any) { setFormError(err.message); }
    finally { setPhotoBusy(false); }
  }

  const units = data?.units ?? [];
  const unverified = units.filter((u) => !u.verified || !u.price_verified).length;

  return (
    <>
      <PageHead title="Appartements" subtitle="Inventaire, prix de base et liens iCal par appartement">
        <button className="adm-btn adm-btn-bronze" onClick={startAdd}>+ Ajouter un appartement</button>
      </PageHead>
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />
      {data?.detectedUnitsPending ? (
        <div className="adm-alert adm-alert-warn">
          <strong>Unités détectées, en attente de confirmation :</strong> {data.detectedUnitsPending}
        </div>
      ) : null}
      {unverified > 0 && (
        <div className="adm-alert adm-alert-warn">
          <strong>{unverified} appartement{unverified > 1 ? 's' : ''} à vérifier</strong> :
          l'inventaire et/ou les prix sont provisoires tant que les cases « Vérifié » ne sont pas cochées
          après contrôle réel (visite, prix confirmé par le propriétaire).
        </div>
      )}

      <section className="adm-card">
        {loading && !data ? <Loading /> : units.length === 0 ? (
          <p className="adm-empty">Aucun appartement.</p>
        ) : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr>
              <th>Appartement</th><th>Propriété</th><th>Capacité</th><th>Prix de base / nuit</th>
              <th>Séjour min.</th><th>Statut</th><th>Vérification</th><th>iCal</th><th>Actions</th>
            </tr></thead>
            <tbody>{units.map((u) => (
              <tr key={u.id} className={!u.verified || !u.price_verified ? 'adm-row-warn' : ''}>
                <td><strong>{u.name}</strong><div className="adm-muted adm-mono">{u.slug}</div>
                  {(u.booking_rating != null || u.airbnb_rating != null) && (
                    <div className="adm-muted">
                      {u.booking_rating != null && <>Booking {String(u.booking_rating).replace('.', ',')}/10{u.booking_reviews ? ` (${u.booking_reviews} avis)` : ''} </>}
                      {u.airbnb_rating != null && <>· Airbnb {String(u.airbnb_rating).replace('.', ',')}★{u.airbnb_reviews ? ` (${u.airbnb_reviews} avis)` : ''}</>}
                      {u.ratings_checked_at ? ` — relevé ${u.ratings_checked_at}` : ''}
                    </div>)}
                  {u.airbnb_listing_id && <div className="adm-muted adm-mono">Airbnb ID {u.airbnb_listing_id}</div>}
                  {u.booking_ref && <div className="adm-muted adm-mono">Réf. Booking observée {u.booking_ref} (non vérifiée)</div>}
                  {u.booking_hotel_id && <div className="adm-muted adm-mono">Booking hotel_id {u.booking_hotel_id}</div>}
                </td>
                <td>{u.property_name}</td>
                <td>{u.capacity} pers.{u.bedrooms != null ? <div className="adm-muted">{u.bedrooms} ch. · {u.bathrooms ?? '—'} sdb{u.size_m2 ? ` · ${u.size_m2} m²` : ''}</div> : null}</td>
                <td>{u.base_price_mad == null
                  ? <UnverifiedBadge />
                  : <>{fmtMad(u.base_price_mad)}{!u.price_verified && <> <UnverifiedBadge /></>}</>}
                  {u.cleaning_fee_mad > 0 && <div className="adm-muted">+ ménage {fmtMad(u.cleaning_fee_mad)}</div>}</td>
                <td>{u.min_stay} nuit{u.min_stay > 1 ? 's' : ''}</td>
                <td>{u.status === 'active'
                  ? <span className="adm-badge adm-badge-green">Actif</span>
                  : <span className="adm-badge adm-badge-grey">Inactif</span>}</td>
                <td>{u.verified ? <VerifiedBadge /> : <UnverifiedBadge />}
                  <div className="adm-muted">{u.price_verified ? 'prix vérifié' : 'prix non vérifié'}</div></td>
                <td>
                  <div className="adm-muted">
                    Booking : {u.ical_booking_url ? 'configuré' : 'non connecté'} ·{' '}
                    Airbnb : {u.ical_airbnb_url ? 'configuré' : 'non connecté'}
                    {u.ical_import_url ? ' · import générique configuré' : ''}
                  </div>
                  <div className="adm-muted">{(u.photos ?? []).length} photo(s)</div>
                  <div className="adm-mono">/api/ical/{u.ical_export_token}.ics</div>
                </td>
                <td><div className="adm-actions">
                  <button className="adm-btn adm-btn-sm adm-btn-ghost" onClick={() => startEdit(u)}>Modifier</button>
                  <button className="adm-btn adm-btn-sm adm-btn-ghost" onClick={() => toggleStatus(u)}>
                    {u.status === 'active' ? 'Désactiver' : 'Activer'}
                  </button>
                </div></td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </section>

      {(editing || showAdd) && (
        <section className="adm-card" id="adm-unit-form">
          <h2>{editing ? `Modifier : ${editing.name}` : 'Nouvel appartement'}</h2>
          {editing?.audit_note && (
            <div className="adm-alert adm-alert-warn"><strong>Note d’audit :</strong> {editing.audit_note}</div>
          )}
          <form onSubmit={submit}>
            <div className="adm-form-grid">
              {showAdd && (
                <>
                  <Field label="Propriété">
                    <select className="adm-select" required value={f.propertyId ?? ''} onChange={set('propertyId')}>
                      <option value="">— Choisir —</option>
                      {(props.data?.properties ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Slug (URL)" hint="minuscules, chiffres, tirets">
                    <input className="adm-input" required pattern="[a-z0-9-]+" value={f.slug ?? ''} onChange={set('slug')} placeholder="centrico-1-appartement-a" />
                  </Field>
                </>
              )}
              <Field label="Nom"><input className="adm-input" required value={f.name ?? ''} onChange={set('name')} /></Field>
              <Field label="Capacité (personnes)"><input className="adm-input" type="number" min={1} max={30} required value={f.capacity ?? ''} onChange={set('capacity')} /></Field>
              <Field label="Chambres"><input className="adm-input" type="number" min={0} value={f.bedrooms ?? ''} onChange={set('bedrooms')} /></Field>
              <Field label="Lits"><input className="adm-input" type="number" min={0} value={f.beds ?? ''} onChange={set('beds')} /></Field>
              <Field label="Salles de bain"><input className="adm-input" type="number" min={0} value={f.bathrooms ?? ''} onChange={set('bathrooms')} /></Field>
              <Field label="Surface (m²)"><input className="adm-input" type="number" min={0} value={f.sizeM2 ?? ''} onChange={set('sizeM2')} /></Field>
              <Field label="Prix de base / nuit (MAD)" hint="vide = à définir">
                <input className="adm-input" type="number" min={0} value={f.basePriceMad ?? ''} onChange={set('basePriceMad')} />
              </Field>
              <Field label="Séjour minimum (nuits)"><input className="adm-input" type="number" min={1} max={90} required value={f.minStay ?? ''} onChange={set('minStay')} /></Field>
              <Field label="Frais de ménage (MAD)"><input className="adm-input" type="number" min={0} value={f.cleaningFeeMad ?? ''} onChange={set('cleaningFeeMad')} /></Field>
              <Field label="Photo (URL)" hint={editing ? 'ajoute une photo' : 'optionnel'}>
                <input className="adm-input" value={f.photoUrl ?? ''} onChange={set('photoUrl')} placeholder="/media/…" />
              </Field>
              {editing && (
                <>
                  <Field label="URL iCal Booking.com" hint="vide = non connecté">
                    <input className="adm-input" type="url" value={f.icalBookingUrl ?? ''} onChange={set('icalBookingUrl')}
                      placeholder="https://ical.booking.com/…" />
                  </Field>
                  <Field label="URL iCal Airbnb" hint="vide = non connecté">
                    <input className="adm-input" type="url" value={f.icalAirbnbUrl ?? ''} onChange={set('icalAirbnbUrl')}
                      placeholder="https://www.airbnb.com/calendar/ical/…" />
                  </Field>
                  <Field label="URL iCal générique (ancien champ)" hint="optionnel">
                    <input className="adm-input" type="url" value={f.icalImportUrl ?? ''} onChange={set('icalImportUrl')}
                      placeholder="https://…/calendar.ics" />
                  </Field>
                </>
              )}
            </div>
            <div style={{ marginTop: 13 }}>
              <Field label="Description">
                <textarea className="adm-textarea" value={f.description ?? ''} onChange={set('description')} />
              </Field>
            </div>
            {editing && (
              <>
                <div className="adm-form-grid" style={{ marginTop: 6 }}>
                  <label className="adm-check">
                    <input type="checkbox" checked={flags.verified}
                      onChange={(e) => setFlags({ ...flags, verified: e.target.checked })} />
                    Appartement vérifié (inventaire réel contrôlé)
                  </label>
                  <label className="adm-check">
                    <input type="checkbox" checked={flags.priceVerified}
                      onChange={(e) => setFlags({ ...flags, priceVerified: e.target.checked })} />
                    Prix vérifié (confirmé par le propriétaire)
                  </label>
                </div>
                <p className="adm-muted" style={{ marginTop: 12 }}>
                  Lien iCal d'export (à coller dans Booking.com / Airbnb pour bloquer les dates vendues ici) :<br />
                  <span className="adm-mono">/api/ical/{editing.ical_export_token}.ics</span>{' '}
                  <button type="button" className="adm-btn adm-btn-sm adm-btn-ghost"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${window.location.origin}/api/ical/${editing.ical_export_token}.ics`);
                      setMsg("Lien d'export iCal copié.");
                    }}>Copier le lien complet</button>
                </p>
              </>
            )}
            {editing && (
              <div style={{ marginTop: 18 }}>
                <h3 style={{ margin: '0 0 4px' }}>Galerie photos</h3>
                <p className="adm-muted" style={{ margin: 0 }}>
                  JPEG / PNG / WebP, 5 Mo max. Les photos téléversées sont stockées en base de
                  données et servies via /api/photos/&lt;id&gt;. La première photo est la couverture.
                </p>
                <div className="adm-gallery">
                  {(editing.photos ?? []).map((ph, i, arr) => (
                    <figure key={ph.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ph.url} alt={ph.alt || editing.name} />
                      <figcaption>
                        #{i + 1} {ph.uploaded ? `· téléversée${ph.size_bytes ? ` (${Math.round(ph.size_bytes / 1024)} Ko)` : ''}` : '· fichier /media'}
                        <div className="adm-actions" style={{ marginTop: 4 }}>
                          <button type="button" className="adm-btn adm-btn-sm adm-btn-ghost"
                            disabled={photoBusy || i === 0} onClick={() => movePhoto(editing, ph.id, -1)}>↑</button>
                          <button type="button" className="adm-btn adm-btn-sm adm-btn-ghost"
                            disabled={photoBusy || i === arr.length - 1} onClick={() => movePhoto(editing, ph.id, 1)}>↓</button>
                          <button type="button" className="adm-btn adm-btn-sm adm-btn-danger"
                            disabled={photoBusy} onClick={() => deletePhoto(editing, ph.id)}>Supprimer</button>
                        </div>
                      </figcaption>
                    </figure>
                  ))}
                  {(editing.photos ?? []).length === 0 && <p className="adm-empty">Aucune photo.</p>}
                </div>
                <div style={{ marginTop: 12 }}>
                  <Field label="Téléverser une photo" hint="JPEG/PNG/WebP, 5 Mo max">
                    <input className="adm-input" type="file" accept="image/jpeg,image/png,image/webp"
                      disabled={photoBusy}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadPhoto(editing, file);
                        e.target.value = '';
                      }} />
                  </Field>
                </div>
              </div>
            )}
            <div className="adm-actions" style={{ marginTop: 16 }}>
              <button className="adm-btn adm-btn-bronze" type="submit">{editing ? 'Enregistrer' : "Créer l'appartement"}</button>
              <button className="adm-btn adm-btn-ghost" type="button"
                onClick={() => { setEditing(null); setShowAdd(false); }}>Annuler</button>
            </div>
          </form>
        </section>
      )}
    </>
  );
}
