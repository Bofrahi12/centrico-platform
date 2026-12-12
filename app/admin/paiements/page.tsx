'use client';
import Link from 'next/link';
import { ErrorBox, Loading, PageHead, fmtMad, useLoad } from '@/components/admin/shared';
import { AddonsSection } from '@/components/admin/OffersSection';

// Admin Payments module view (Ultimate backend). Read surface over
// /api/admin/payments: provider/flag state is shown honestly — online
// payment ships disabled, the only provider implemented is a labelled
// mock, and no real money moves until a Moroccan acquirer is contracted.
interface PaymentsData {
  provider: { configured: string; usable: string | null; isMock: boolean; note: string };
  flags: Record<string, boolean>;
  totals: { receivedMad: number; refundedMad: number; netMad: number };
  intents: any[]; ledger: any[]; balances: any[]; receipts: any[];
  webhookEvents: any[];
}

export default function AdminPaymentsPage() {
  const { data, error, loading } = useLoad<PaymentsData>('/api/admin/payments');
  return (
    <>
      <PageHead title="Paiements"
        subtitle="Intentions de paiement, encaissements, remboursements, reçus — paiement à l’arrivée par défaut" />
      <ErrorBox error={error} />
      {loading && !data ? <Loading /> : data ? (
        <>
          <div className="adm-alert adm-alert-warn">
            <strong>État du paiement en ligne :</strong> {data.provider.note}
            <br />
            Flags — instant : {data.flags.instant_booking_enabled ? 'ON' : 'OFF'} ·
            paiement en ligne : {data.flags.online_payment_enabled ? 'ON' : 'OFF'} ·
            acompte : {data.flags.deposit_enabled ? 'ON' : 'OFF'}
            {' '}(bascule réservée au propriétaire :{' '}
            <Link href="/admin/parametres#flags">Paramètres → Modes de réservation</Link>)
          </div>
          <div className="adm-grid adm-grid-stats">
            <div className="adm-stat"><div className="adm-stat-label">Encaissé (brut)</div>
              <div className="adm-stat-value">{fmtMad(data.totals.receivedMad)}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Remboursé</div>
              <div className="adm-stat-value">{fmtMad(data.totals.refundedMad)}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Net reçu</div>
              <div className="adm-stat-value">{fmtMad(data.totals.netMad)}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Intentions</div>
              <div className="adm-stat-value">{data.intents.length}</div></div>
          </div>

          <h2>Intentions de paiement</h2>
          {data.intents.length === 0
            ? <p className="adm-empty">Aucune intention (paiement en ligne désactivé ou jamais utilisé).</p>
            : (
              <table className="adm-table"><thead><tr>
                <th>Référence</th><th>Client</th><th>Objet</th><th>Montant</th>
                <th>Prestataire</th><th>Statut</th><th>Créée</th>
              </tr></thead><tbody>
                {data.intents.map((i) => (
                  <tr key={i.id}><td>{i.reference}</td><td>{i.full_name}</td>
                    <td>{i.purpose}</td><td>{fmtMad(i.amount_mad)}</td>
                    <td>{i.provider}{i.provider === 'mock' ? ' (TEST)' : ''}</td>
                    <td>{i.status}</td><td>{i.created_at}</td></tr>
                ))}
              </tbody></table>
            )}

          <h2>Soldes par réservation</h2>
          <table className="adm-table"><thead><tr>
            <th>Référence</th><th>Statut</th><th>Total</th><th>Reçu net</th>
            <th>Reste dû</th><th>Paiement</th>
          </tr></thead><tbody>
            {data.balances.map((b) => (
              <tr key={b.reference}><td>{b.reference}</td><td>{b.status}</td>
                <td>{fmtMad(b.total_mad)}</td><td>{fmtMad(b.paid_net_mad)}</td>
                <td>{fmtMad(b.balance_due_mad)}</td><td>{b.payment_status}</td></tr>
            ))}
          </tbody></table>

          <h2>Reçus</h2>
          {data.receipts.length === 0
            ? <p className="adm-empty">Aucun reçu émis.</p>
            : (
              <table className="adm-table"><thead><tr>
                <th>Numéro</th><th>Référence</th><th>Type</th><th>Montant</th>
                <th>Méthode</th><th>Client</th><th>Imprimer</th>
              </tr></thead><tbody>
                {data.receipts.map((r) => (
                  <tr key={r.id}><td>{r.receipt_number}</td><td>{r.reference}</td>
                    <td>{r.kind}</td><td>{fmtMad(r.amount_mad)}</td>
                    <td>{r.method}</td><td>{r.issued_to}</td>
                    <td><a href={`/api/admin/payments/receipts/${r.id}?format=html`}
                      target="_blank" rel="noreferrer">Reçu</a></td></tr>
                ))}
              </tbody></table>
            )}
        </>
      ) : null}
      <AddonsSection />
    </>
  );
}
