'use client';
import { useState } from 'react';
import {
  ErrorBox, Loading, SuccessBox, apiFetch, useLoad,
} from '@/components/admin/shared';

// Feature-flag toggles (integration 2026-12-12). All flags ship OFF:
// admin approval + pay on arrival are the live default. Only the OWNER
// can flip a flag — the API enforces it (flags:mutate); this UI merely
// disables the buttons for other roles and explains why. Enabling
// always asks for explicit confirmation with the consequences spelled
// out; nothing here invents a payment provider.
interface FlagsData {
  flags: Record<string, boolean>;
  descriptions: Record<string, string>;
  provider: { configured: string; usable: string | null; isMock: boolean; note: string };
  checkoutGate: { ready: boolean; usable: string | null; isMock: boolean; reason: string };
  rows: { key: string; enabled: number; updated_by: string; updated_at: string }[];
  canMutate: boolean;
}

const FLAG_LABEL: Record<string, string> = {
  instant_booking_enabled: 'Confirmation immédiate (instant booking)',
  online_payment_enabled: 'Paiement en ligne',
  deposit_enabled: 'Acompte en ligne',
};
const FLAG_WARNING: Record<string, string> = {
  instant_booking_enabled:
    'Les demandes éligibles (disponibilité vérifiée + prix vérifié + règles) seront CONFIRMÉES sans validation admin. Ne l’activez que si les prix et le calendrier (iCal) sont à jour.',
  online_payment_enabled:
    'Sans prestataire réel contracté (acquéreur CMI / PayZone / ChariPay), aucun argent réel ne peut être encaissé : le seul prestataire implémenté est un MOCK de test. Stripe est indisponible au Maroc.',
  deposit_enabled:
    'Un acompte en ligne sera exigé pour confirmer en instantané. Sans prestataire utilisable, les demandes retombent en validation manuelle (jamais de confirmation instantanée non payée).',
};
const FLAG_ORDER = [
  'instant_booking_enabled', 'online_payment_enabled', 'deposit_enabled',
] as const;

export default function FlagsSection() {
  const { data, error, loading, reload } = useLoad<FlagsData>('/api/admin/flags');
  const [busyKey, setBusyKey] = useState('');
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');

  async function toggle(key: string, enabled: boolean) {
    const label = FLAG_LABEL[key] ?? key;
    const question = enabled
      ? `Activer « ${label} » ?\n\n${FLAG_WARNING[key] ?? ''}\n\n` +
        'Le défaut actuel (validation admin + paiement à l’arrivée) sera remplacé pour les demandes éligibles.'
      : `Désactiver « ${label} » ?\n\nRetour au défaut : validation admin + paiement à l’arrivée.`;
    if (!window.confirm(question)) return;
    setBusyKey(key); setMsg(''); setFormError('');
    try {
      await apiFetch('/api/admin/flags', {
        method: 'PATCH', body: JSON.stringify({ key, enabled }),
      });
      setMsg(`« ${label} » ${enabled ? 'activé' : 'désactivé'} (journalisé).`);
      await reload();
    } catch (e: any) { setFormError(e.message); }
    finally { setBusyKey(''); }
  }

  return (
    <section className="adm-card" id="flags">
      <h2>Modes de réservation &amp; paiement (feature flags)</h2>
      <div className="adm-alert adm-alert-info">
        <strong>Défaut actuel : tout est OFF</strong> — chaque demande est validée
        manuellement par l’administration et le paiement se fait à l’arrivée.
        L’activation est réservée au <strong>propriétaire (OWNER)</strong> et chaque
        bascule est journalisée.
      </div>
      <ErrorBox error={error || formError} /><SuccessBox msg={msg} />
      {loading && !data ? <Loading /> : data ? (
        <>
          <p className="adm-muted">
            Prestataire de paiement : {data.provider.note}
            {data.provider.isMock ? ' (MOCK/TEST — aucun argent réel)' : ''}
          </p>
          {!data.checkoutGate.ready && (
            <div className="adm-alert adm-alert-warn">
              <strong>Gate checkout :</strong> acompte / paiement en ligne
              (et confirmation immédiate si un flag paiement est actif)
              ne peuvent pas être activés tant qu’un checkout client
              fonctionnel n’existe pas. {data.checkoutGate.reason}
            </div>
          )}
          {!data.canMutate && (
            <div className="adm-alert adm-alert-warn">
              Votre rôle peut consulter ces réglages mais pas les modifier :
              la bascule est réservée au propriétaire.
            </div>
          )}
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr>
              <th>Mode</th><th>État</th><th>Description</th><th>Dernière bascule</th><th>Action</th>
            </tr></thead>
            <tbody>
              {FLAG_ORDER.map((key) => {
                const on = Boolean(data.flags[key]);
                // Mirror of the server hard gate (PATCH re-enforces):
                // enabling a payment flag needs a ready checkout;
                // instant needs it only while a payment flag is on.
                const gateBlocked = !on && !data.checkoutGate.ready &&
                  (key !== 'instant_booking_enabled' ||
                    Boolean(data.flags.deposit_enabled ||
                      data.flags.online_payment_enabled));
                const row = data.rows.find((r) => r.key === key);
                return (
                  <tr key={key}>
                    <td><strong>{FLAG_LABEL[key]}</strong><br />
                      <span className="adm-mono adm-muted">{key}</span></td>
                    <td>
                      <span className={`adm-badge ${on ? 'adm-badge-amber' : 'adm-badge-green'}`}>
                        {on ? 'ON' : 'OFF (défaut)'}
                      </span>
                    </td>
                    <td>{data.descriptions[key]}
                      <br /><span className="adm-muted">{FLAG_WARNING[key]}</span></td>
                    <td>{row?.updated_by
                      ? `${row.updated_by} · ${row.updated_at}` : 'jamais basculé'}</td>
                    <td>
                      <button type="button"
                        className={`adm-btn adm-btn-sm ${on ? 'adm-btn-danger' : 'adm-btn-bronze'}`}
                        disabled={!data.canMutate || busyKey === key || gateBlocked}
                        title={gateBlocked
                          ? `Gate checkout : ${data.checkoutGate.reason}`
                          : data.canMutate ? '' : 'Réservé au propriétaire (OWNER)'}
                        onClick={() => toggle(key, !on)}>
                        {busyKey === key ? '…' : on ? 'Désactiver' : 'Activer…'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table></div>
        </>
      ) : null}
    </section>
  );
}
