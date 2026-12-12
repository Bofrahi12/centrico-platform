'use client';
import { ErrorBox, Loading, PageHead, fmtMad, useLoad } from '@/components/admin/shared';

interface Stats {
  today: string;
  totals: {
    requests: number; confirmed: number; pending: number; cancelled: number;
    rejected: number; expired: number; cancellationRatePercent: number | null;
    recordedRevenueMad: number; pricedConfirmedTotalMad: number;
    avgStayNights: number | null; avgLeadDays: number | null;
    guestsWithConfirmedStay: number; returningGuests: number;
    returningRatePercent: number | null;
  };
  perUnit: { slug: string; name: string; status: string; confirmedStays: number;
    past30: { nights: number; percent: number }; next30: { nights: number; percent: number };
    adrMad: number | null; pricedStays: number }[];
  bySource: Record<string, number>; byStatus: Record<string, number>;
  funnel30d: Record<string, number | string | null>;
  visitors: null;
}
const pct = (n: number | null) => (n === null ? '—' : `${n} %`);
const num = (n: number | null, suffix = '') => (n === null ? '—' : `${n}${suffix}`);

export default function StatistiquesPage() {
  const { data, error, loading } = useLoad<Stats>('/api/admin/stats');
  return (
    <>
      <PageHead title="Statistiques"
        subtitle="Chiffres calculés depuis les réservations et paiements réels uniquement — rien n’est estimé." />
      <ErrorBox error={error} />
      {loading && !data ? <Loading /> : data ? (
        <>
          <div className="adm-alert adm-alert-warn">
            <strong>Visiteurs / sessions : indisponibles.</strong> Aucun identifiant GA4 réel
            n’est configuré — ce tableau n’invente aucun trafic. Le tunnel ci-dessous compte
            seulement les actions observées par le serveur (30 derniers jours).
          </div>
          <div className="adm-grid adm-grid-stats">
            <div className="adm-stat"><div className="adm-stat-label">Demandes reçues</div><div className="adm-stat-value">{data.totals.requests}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Confirmées</div><div className="adm-stat-value">{data.totals.confirmed}</div><div className="adm-stat-note">{data.totals.pending} en attente</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Taux d’annulation</div><div className="adm-stat-value">{pct(data.totals.cancellationRatePercent)}</div><div className="adm-stat-note">{data.totals.cancelled} annulée(s), {data.totals.rejected} refusée(s), {data.totals.expired} expirée(s)</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Revenus encaissés (enregistrés)</div><div className="adm-stat-value">{fmtMad(data.totals.recordedRevenueMad)}</div><div className="adm-stat-note">paiements réels, net des remboursements</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Valeur des séjours confirmés tarifés</div><div className="adm-stat-value">{fmtMad(data.totals.pricedConfirmedTotalMad)}</div><div className="adm-stat-note">hors séjours « selon les dates »</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Durée moyenne de séjour</div><div className="adm-stat-value">{num(data.totals.avgStayNights, ' n.')}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Délai moyen de réservation</div><div className="adm-stat-value">{num(data.totals.avgLeadDays, ' j')}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Clients fidèles</div><div className="adm-stat-value">{pct(data.totals.returningRatePercent)}</div><div className="adm-stat-note">{data.totals.returningGuests} / {data.totals.guestsWithConfirmedStay} client(s) avec séjour confirmé</div></div>
          </div>

          <section className="adm-card">
            <h2>Occupation et tarif moyen par appartement</h2>
            <p className="adm-muted">Occupation = nuits confirmées chevauchant la fenêtre / 30 nuits.
              Tarif moyen (ADR) = total des séjours confirmés tarifés / leurs nuits — « — » si aucun prix confirmé.</p>
            <div className="adm-table-wrap"><table className="adm-table">
              <thead><tr><th>Appartement</th><th>Séjours confirmés</th><th>Occupation 30 j passés</th>
                <th>Occupation 30 j à venir</th><th>Tarif moyen / nuit</th></tr></thead>
              <tbody>{data.perUnit.map((u) => (
                <tr key={u.slug}>
                  <td>{u.name}{u.status !== 'active' ? ' (inactif)' : ''}</td>
                  <td>{u.confirmedStays}</td>
                  <td>{u.past30.percent} % ({u.past30.nights} n.)</td>
                  <td>{u.next30.percent} % ({u.next30.nights} n.)</td>
                  <td>{u.adrMad === null ? '—' : `${fmtMad(u.adrMad)} (${u.pricedStays} séjour(s) tarifé(s))`}</td>
                </tr>))}
              </tbody></table></div>
          </section>

          <div className="adm-grid adm-grid-2">
            <section className="adm-card">
              <h2>Demandes par source</h2>
              {Object.keys(data.bySource).length === 0 ? <p className="adm-empty">Aucune demande.</p> : (
                <div className="adm-table-wrap"><table className="adm-table">
                  <tbody>{Object.entries(data.bySource).map(([k, v]) => (
                    <tr key={k}><td>{k}</td><td>{v}</td></tr>))}
                  </tbody></table></div>)}
            </section>
            <section className="adm-card">
              <h2>Tunnel interne (30 jours)</h2>
              <div className="adm-table-wrap"><table className="adm-table">
                <tbody>
                  <tr><td>Recherches de disponibilité</td><td>{Number(data.funnel30d.availability_search ?? 0)}</td></tr>
                  <tr><td>Demandes de réservation</td><td>{Number(data.funnel30d.booking_request ?? 0)}</td></tr>
                  <tr><td>Conversion recherche → demande</td>
                    <td>{data.funnel30d.searchToRequestPercent === null || data.funnel30d.searchToRequestPercent === undefined
                      ? '—' : `${data.funnel30d.searchToRequestPercent} %`}</td></tr>
                  <tr><td>Clics WhatsApp</td><td>{Number(data.funnel30d.whatsapp_click ?? 0)}</td></tr>
                  <tr><td>Clics téléphone</td><td>{Number(data.funnel30d.phone_click ?? 0)}</td></tr>
                </tbody></table></div>
              <p className="adm-muted">{String(data.funnel30d.note ?? '')}</p>
            </section>
          </div>
        </>
      ) : null}
    </>
  );
}
