'use client';
import Link from 'next/link';
import { ErrorBox, Loading, PageHead, fmtDate, fmtMad, useLoad } from '@/components/admin/shared';

interface Overview {
  totalReservations: number; pending: number; confirmed: number; cancelled: number;
  expired: number; checkedIn: number; checkedOut: number; completed: number;
  totalApartments: number; activeApartments: number;
  currentGuests: { count: number; list: { reference: string; check_in: string; check_out: string; unit_name: string; full_name: string; phone: string }[] };
  // Revenue aggregates are manager+ only: the API sends null for
  // reception (revenueVisible=false) and the cards below hide them.
  monthlyRevenue: { currentMonth: string; currentMad: number; previousMonth: string; previousMad: number;
    byMonth: { month: string; revenueMad: number }[] } | null;
  cancellationStats: { cancelled: number; expired: number; ratePercent: number;
    byMonth: { month: string; cancellations: number; approvals: number; ratePercent: number }[] };
  occupancyPercentMonth: number; recordedRevenueMad: number | null;
  revenueVisible?: boolean; awaitingPayment?: number; noShow?: number;
  flags?: Record<string, boolean>;
  upcomingArrivals: { reference: string; check_in: string; unit_name: string; full_name: string; phone: string }[];
  upcomingDepartures: { reference: string; check_out: string; unit_name: string; full_name: string }[];
  syncFailures: number; unverifiedUnits: number;
}

export default function AdminOverviewPage() {
  const { data, error, loading } = useLoad<Overview>('/api/admin/overview');
  return (
    <>
      <PageHead title="Vue d'ensemble" subtitle="Activité des réservations directes Centrico" />
      <ErrorBox error={error} />
      {loading && !data ? <Loading /> : data ? (
        <>
          {data.pending > 0 && (
            <div className="adm-alert adm-alert-warn">
              <strong>{data.pending} demande{data.pending > 1 ? 's' : ''} en attente</strong> de confirmation —{' '}
              <Link href="/admin/reservations?status=PENDING_ADMIN_CONFIRMATION">traiter les réservations</Link>
            </div>
          )}
          {data.syncFailures > 0 && (
            <div className="adm-alert adm-alert-danger">
              <strong>{data.syncFailures} échec{data.syncFailures > 1 ? 's' : ''} / conflit{data.syncFailures > 1 ? 's' : ''} de synchronisation</strong>{' '}
              sur les 7 derniers jours — <Link href="/admin/synchronisation">voir la synchronisation</Link>
            </div>
          )}
          {data.unverifiedUnits > 0 && (
            <div className="adm-alert adm-alert-warn">
              <strong>{data.unverifiedUnits} appartement{data.unverifiedUnits > 1 ? 's' : ''} non vérifié{data.unverifiedUnits > 1 ? 's' : ''}</strong>{' '}
              (inventaire ou prix provisoires) — <Link href="/admin/appartements">vérifier les appartements</Link>
            </div>
          )}

          <div className="adm-grid adm-grid-stats">
            <div className="adm-stat"><div className="adm-stat-label">Réservations (total)</div><div className="adm-stat-value">{data.totalReservations}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">En attente</div><div className="adm-stat-value">{data.pending}</div><div className="adm-stat-note">à confirmer / examiner</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Confirmées</div><div className="adm-stat-value">{data.confirmed}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Annulées</div><div className="adm-stat-value">{data.cancelled}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Occupation (mois)</div><div className="adm-stat-value">{data.occupancyPercentMonth} %</div><div className="adm-stat-note">nuits confirmées / capacité</div></div>
            {data.monthlyRevenue && (
              <div className="adm-stat"><div className="adm-stat-label">Revenus enregistrés</div><div className="adm-stat-value">{fmtMad(data.recordedRevenueMad)}</div><div className="adm-stat-note">paiements effectivement reçus (net des remboursements)</div></div>
            )}
            <div className="adm-stat"><div className="adm-stat-label">Appartements</div><div className="adm-stat-value">{data.totalApartments}</div><div className="adm-stat-note">{data.activeApartments} actif(s)</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Clients sur place</div><div className="adm-stat-value">{data.currentGuests.count}</div><div className="adm-stat-note">checked-in en cours</div></div>
            {data.monthlyRevenue && (
              <div className="adm-stat"><div className="adm-stat-label">Revenus {data.monthlyRevenue.currentMonth}</div><div className="adm-stat-value">{fmtMad(data.monthlyRevenue.currentMad)}</div><div className="adm-stat-note">mois précédent ({data.monthlyRevenue.previousMonth}) : {fmtMad(data.monthlyRevenue.previousMad)}</div></div>
            )}
            {(data.awaitingPayment ?? 0) > 0 && (
              <div className="adm-stat"><div className="adm-stat-label">En attente de paiement</div><div className="adm-stat-value">{data.awaitingPayment}</div><div className="adm-stat-note">dates bloquées temporairement</div></div>
            )}
            <div className="adm-stat"><div className="adm-stat-label">Taux d’annulation</div><div className="adm-stat-value">{data.cancellationStats.ratePercent} %</div><div className="adm-stat-note">{data.cancellationStats.cancelled} annulée(s), {data.cancellationStats.expired} expirée(s) — expirées exclues du taux</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Séjours terminés</div><div className="adm-stat-value">{data.completed}</div><div className="adm-stat-note">{data.checkedOut} en attente de clôture (checked-out)</div></div>
          </div>

          <div className="adm-grid adm-grid-2">
            <section className="adm-card">
              <h2>Clients actuellement sur place ({data.currentGuests.count})</h2>
              {data.currentGuests.list.length === 0 ? <p className="adm-empty">Aucun client checked-in.</p> : (
                <div className="adm-table-wrap"><table className="adm-table">
                  <thead><tr><th>Client</th><th>Appartement</th><th>Séjour</th><th>Téléphone</th><th>Réf.</th></tr></thead>
                  <tbody>{data.currentGuests.list.map((r) => (
                    <tr key={r.reference}>
                      <td>{r.full_name}</td><td>{r.unit_name}</td>
                      <td>{fmtDate(r.check_in)} → {fmtDate(r.check_out)}</td>
                      <td>{r.phone}</td><td className="adm-mono">{r.reference}</td>
                    </tr>))}
                  </tbody>
                </table></div>
              )}
            </section>
            <section className="adm-card">
              <h2>{data.monthlyRevenue ? 'Revenus & annulations par mois' : 'Annulations par mois'}</h2>
              <p className="adm-muted">{data.monthlyRevenue
                ? 'Revenus = paiements enregistrés (net des remboursements), par date de paiement. '
                : 'Les revenus sont réservés aux rôles manager/propriétaire. '}
                Taux mensuel = annulations / (annulations + approbations du mois).</p>
              <div className="adm-table-wrap"><table className="adm-table">
                <thead><tr><th>Mois</th>{data.monthlyRevenue && <th>Revenus</th>}<th>Annulations</th><th>Approbations</th><th>Taux</th></tr></thead>
                <tbody>{data.cancellationStats.byMonth.map((m, i) => (
                  <tr key={m.month}>
                    <td className="adm-mono">{m.month}</td>
                    {data.monthlyRevenue && <td>{fmtMad(data.monthlyRevenue.byMonth[i]?.revenueMad)}</td>}
                    <td>{m.cancellations}</td>
                    <td>{m.approvals}</td>
                    <td>{m.ratePercent} %</td>
                  </tr>))}
                </tbody>
              </table></div>
            </section>
          </div>

          <div className="adm-grid adm-grid-2">
            <section className="adm-card">
              <h2>Prochaines arrivées</h2>
              {data.upcomingArrivals.length === 0 ? <p className="adm-empty">Aucune arrivée confirmée à venir.</p> : (
                <div className="adm-table-wrap"><table className="adm-table">
                  <thead><tr><th>Arrivée</th><th>Client</th><th>Appartement</th><th>Téléphone</th><th>Réf.</th></tr></thead>
                  <tbody>{data.upcomingArrivals.map((r) => (
                    <tr key={r.reference}>
                      <td>{fmtDate(r.check_in)}</td><td>{r.full_name}</td><td>{r.unit_name}</td>
                      <td>{r.phone}</td><td className="adm-mono">{r.reference}</td>
                    </tr>))}
                  </tbody>
                </table></div>
              )}
            </section>
            <section className="adm-card">
              <h2>Prochains départs</h2>
              {data.upcomingDepartures.length === 0 ? <p className="adm-empty">Aucun départ confirmé à venir.</p> : (
                <div className="adm-table-wrap"><table className="adm-table">
                  <thead><tr><th>Départ</th><th>Client</th><th>Appartement</th><th>Réf.</th></tr></thead>
                  <tbody>{data.upcomingDepartures.map((r) => (
                    <tr key={r.reference}>
                      <td>{fmtDate(r.check_out)}</td><td>{r.full_name}</td><td>{r.unit_name}</td>
                      <td className="adm-mono">{r.reference}</td>
                    </tr>))}
                  </tbody>
                </table></div>
              )}
            </section>
          </div>
        </>
      ) : null}
    </>
  );
}
