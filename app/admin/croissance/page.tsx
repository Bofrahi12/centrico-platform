'use client';
import { ErrorBox, Loading, PageHead, useLoad } from '@/components/admin/shared';

interface Growth {
  units: number;
  funnel: Record<string, number | null>;
  followUp: { reference: string; unit: string; status: string; checkIn: string;
    ageHours: number; channel: string; source: string | null; action: string }[];
  dailyOps: { date: string; arrivalsToday: number; departuresToday: number;
    pendingDecisions: number; requestsLast24h: number;
    notificationsByStatus: Record<string, number> };
  capacity: { avgStayNights: number; occupancyPercent: number;
    bookingsPerMonth17: number; unitsNeededFor1000: number;
    additionalUnits: number }[];
  attribution: { reference: string; status: string; channel: string;
    source: string | null; landingPath: string | null }[];
}

const LABELS: [string, string][] = [
  ['visitors', 'Visiteurs (GA4/GSC requis)'],
  ['unitViews30d', 'Vues appartements (30 j)'],
  ['availabilitySearches30d', 'Recherches disponibilité (30 j)'],
  ['formStarts30d', 'Formulaires commencés (30 j)'],
  ['bookingRequests', 'Demandes de réservation'],
  ['qualifiedRequests', 'Demandes qualifiées'],
  ['pendingDecision', 'En attente de décision'],
  ['approvedReservations', 'Réservations approuvées'],
  ['confirmedBookings', 'Réservations confirmées'],
  ['completedStays', 'Séjours terminés'],
  ['cancelled', 'Annulées'], ['rejected', 'Refusées'], ['expired', 'Expirées'],
];

export default function CroissancePage() {
  const { data, error, loading } = useLoad<Growth>('/api/admin/growth');
  return (
    <>
      <PageHead title="Croissance"
        subtitle="Entonnoir réel, capacité et suivi — une demande n’est jamais comptée comme réservation confirmée." />
      <ErrorBox error={error} />
      {loading && !data ? <Loading /> : data ? (
        <>
          <div className="adm-grid adm-grid-stats">
            {LABELS.map(([k, label]) => (
              <div className="adm-stat" key={k}>
                <div className="adm-stat-label">{label}</div>
                <div className="adm-stat-value">
                  {data.funnel[k] === null ? '—' : data.funnel[k]}</div>
              </div>
            ))}
          </div>
          <h2>Opérations du jour ({data.dailyOps.date})</h2>
          <p>Arrivées : {data.dailyOps.arrivalsToday} · Départs :{' '}
            {data.dailyOps.departuresToday} · Décisions en attente :{' '}
            {data.dailyOps.pendingDecisions} · Demandes 24 h :{' '}
            {data.dailyOps.requestsLast24h}</p>
          <h2>File de suivi</h2>
          {data.followUp.length === 0 ? <p>Rien en attente.</p> : (
            <table className="adm-table"><thead><tr>
              <th>Référence</th><th>Appartement</th><th>Statut</th>
              <th>Arrivée</th><th>Âge (h)</th><th>Source</th><th>Action</th>
            </tr></thead><tbody>
              {data.followUp.map((f) => (
                <tr key={f.reference}><td>{f.reference}</td><td>{f.unit}</td>
                  <td>{f.status}</td><td>{f.checkIn}</td><td>{f.ageHours}</td>
                  <td>{f.channel}{f.source ? ` / ${f.source}` : ''}</td>
                  <td>{f.action}</td></tr>
              ))}
            </tbody></table>
          )}
          <h2>Capacité ({data.units} appartements) et objectif 1 000 / mois</h2>
          <table className="adm-table"><thead><tr>
            <th>Séjour moyen (nuits)</th><th>Occupation</th>
            <th>Réservations / mois (actuel)</th>
            <th>Appartements pour 1 000 / mois</th><th>À ajouter</th>
          </tr></thead><tbody>
            {data.capacity.map((c) => (
              <tr key={`${c.avgStayNights}-${c.occupancyPercent}`}>
                <td>{c.avgStayNights}</td><td>{c.occupancyPercent} %</td>
                <td>{c.bookingsPerMonth17}</td><td>{c.unitsNeededFor1000}</td>
                <td>+{c.additionalUnits}</td></tr>
            ))}
          </tbody></table>
          <h2>Attribution par réservation</h2>
          <table className="adm-table"><thead><tr>
            <th>Référence</th><th>Statut</th><th>Canal</th><th>Source</th>
            <th>Page d’arrivée</th></tr></thead><tbody>
            {data.attribution.map((a) => (
              <tr key={a.reference}><td>{a.reference}</td><td>{a.status}</td>
                <td>{a.channel}</td><td>{a.source ?? '—'}</td>
                <td>{a.landingPath ?? '—'}</td></tr>
            ))}
          </tbody></table>
        </>
      ) : null}
    </>
  );
}
