'use client';
import { FormEvent, useEffect, useState } from 'react';
import {
  ErrorBox, Field, Loading, PageHead, SuccessBox, apiFetch, useLoad,
} from '@/components/admin/shared';
import UsersSection from '@/components/admin/UsersSection';
import FlagsSection from '@/components/admin/FlagsSection';

const KEYS = [
  'whatsapp_number', 'phone_display', 'phone_fixed', 'currency', 'timezone',
  'checkin_window', 'checkout_window', 'cancellation_policy',
  'ga4_id', 'google_ads_id', 'smtp_host', 'smtp_user', 'smtp_from', 'smtp_port',
  'pending_hold_hours', 'admin_alert_email', 'admin_whatsapp_number',
] as const;

export default function SettingsPage() {
  const { data, error, loading, reload } = useLoad<{ settings: Record<string, string> }>('/api/admin/settings');
  const [f, setF] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) {
      const init: Record<string, string> = {};
      for (const k of KEYS) init[k] = data.settings[k] ?? '';
      setF(init);
    }
  }, [data]);

  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault(); setFormError(''); setMsg(''); setBusy(true);
    try {
      const payload: Record<string, string> = {};
      for (const k of KEYS) payload[k] = (f[k] ?? '').trim();
      await apiFetch('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(payload) });
      setMsg('Paramètres enregistrés.');
      await reload();
    } catch (err: any) { setFormError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHead title="Paramètres" subtitle="Coordonnées, règles du séjour et intégrations" />
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />
      {loading && !data ? <Loading /> : (
        <form onSubmit={submit}>
          <section className="adm-card">
            <h2>Contact</h2>
            <div className="adm-form-grid">
              <Field label="Numéro WhatsApp" hint="format international, ex. 2126…">
                <input className="adm-input" value={f.whatsapp_number ?? ''} onChange={set('whatsapp_number')} placeholder="2126XXXXXXXX" />
              </Field>
              <Field label="Téléphone affiché">
                <input className="adm-input" value={f.phone_display ?? ''} onChange={set('phone_display')} placeholder="+212 6 …" />
              </Field>
              <Field label="Téléphone fixe">
                <input className="adm-input" value={f.phone_fixed ?? ''} onChange={set('phone_fixed')} placeholder="+212 5 …" />
              </Field>
              <Field label="Devise"><input className="adm-input" value={f.currency ?? ''} onChange={set('currency')} placeholder="MAD" /></Field>
              <Field label="Fuseau horaire"><input className="adm-input" value={f.timezone ?? ''} onChange={set('timezone')} placeholder="Africa/Casablanca" /></Field>
            </div>
          </section>

          <section className="adm-card">
            <h2>Règles du séjour</h2>
            <div className="adm-form-grid">
              <Field label="Arrivée (check-in)"><input className="adm-input" value={f.checkin_window ?? ''} onChange={set('checkin_window')} placeholder="À partir de 15h00" /></Field>
              <Field label="Départ (check-out)"><input className="adm-input" value={f.checkout_window ?? ''} onChange={set('checkout_window')} placeholder="Avant 11h00" /></Field>
            </div>
            <div className="adm-form-grid" style={{ marginTop: 13 }}>
              <Field label="Expiration des demandes en attente (heures)"
                hint="défaut 24 ; passé ce délai sans confirmation, la demande expire et les dates sont libérées">
                <input className="adm-input" type="number" min={1} max={720}
                  value={f.pending_hold_hours ?? ''} onChange={set('pending_hold_hours')} placeholder="24" />
              </Field>
            </div>
            <div style={{ marginTop: 13 }}>
              <Field label="Politique d'annulation">
                <textarea className="adm-textarea" value={f.cancellation_policy ?? ''} onChange={set('cancellation_policy')}
                  placeholder="Ex. : annulation gratuite jusqu'à 7 jours avant l'arrivée…" />
              </Field>
            </div>
          </section>

          <section className="adm-card">
            <h2>Mesure & publicité (Google)</h2>
            <div className="adm-alert adm-alert-warn">
              Ces identifiants doivent être ceux des comptes <strong>de Centrico</strong> (Google Analytics 4
              et Google Ads). Tant qu'ils sont vides ou provisoires, aucune mesure ni conversion publicitaire
              n'est enregistrée — ne lancez pas de campagne Ads avant de les avoir renseignés et vérifiés.
            </div>
            <div className="adm-form-grid">
              <Field label="Google Analytics 4 (ID de mesure)"><input className="adm-input" value={f.ga4_id ?? ''} onChange={set('ga4_id')} placeholder="G-XXXXXXXXXX" /></Field>
              <Field label="Google Ads (ID de conversion)"><input className="adm-input" value={f.google_ads_id ?? ''} onChange={set('google_ads_id')} placeholder="AW-XXXXXXXXX" /></Field>
            </div>
          </section>

          <section className="adm-card">
            <h2>E-mails (SMTP)</h2>
            <div className="adm-alert adm-alert-warn">
              <strong>Attention :</strong> sans serveur SMTP réel configuré ici, les e-mails de confirmation
              ne partent pas — ils sont seulement journalisés côté serveur (« log-only »).
              Le client ne reçoit alors que la confirmation WhatsApp / à l'écran. Renseignez un vrai
              compte d'envoi avant de compter sur l'e-mail.
            </div>
            <div className="adm-form-grid">
              <Field label="Serveur SMTP (hôte)"><input className="adm-input" value={f.smtp_host ?? ''} onChange={set('smtp_host')} placeholder="smtp.exemple.com" /></Field>
              <Field label="Port SMTP" hint="587 STARTTLS, 465 TLS direct">
                <input className="adm-input" type="number" min={1} max={65535} value={f.smtp_port ?? ''} onChange={set('smtp_port')} placeholder="587" />
              </Field>
              <Field label="Utilisateur SMTP"><input className="adm-input" value={f.smtp_user ?? ''} onChange={set('smtp_user')} /></Field>
              <Field label="Adresse d'expédition"><input className="adm-input" value={f.smtp_from ?? ''} onChange={set('smtp_from')} placeholder="reservations@centrico.ma" /></Field>
              <Field label="Alerte admin — e-mail externe" hint="reçoit une alerte à chaque nouvelle demande (SMTP requis) ; la variable serveur ADMIN_ALERT_EMAIL, si définie, a priorité">
                <input className="adm-input" type="email" value={f.admin_alert_email ?? ''} onChange={set('admin_alert_email')} placeholder="admin@exemple.com" />
              </Field>
              <Field label="Alerte admin — WhatsApp" hint="numéro qui doit recevoir l’alerte de nouvelle demande ; sans API WhatsApp Business, l’alerte est préparée dans Notifications pour envoi manuel wa.me (jamais envoyée seule) ; ADMIN_WHATSAPP_NUMBER serveur a priorité">
                <input className="adm-input" value={f.admin_whatsapp_number ?? ''} onChange={set('admin_whatsapp_number')} placeholder="2126XXXXXXXX" />
              </Field>
            </div>
            <p className="adm-muted">Le mot de passe SMTP ne se saisit pas ici : il doit être fourni via la variable d'environnement serveur <span className="adm-mono">SMTP_PASSWORD</span>, jamais dans l'interface ni en base. Sans hôte + utilisateur + expéditeur + SMTP_PASSWORD, aucun e-mail ne part : les messages restent « journalisés seulement » (voir Notifications).</p>
          </section>

          <button className="adm-btn adm-btn-bronze" type="submit" disabled={busy}>
            {busy ? 'Enregistrement…' : 'Enregistrer les paramètres'}
          </button>
        </form>
      )}
      <FlagsSection />
      <UsersSection />
    </>
  );
}
