'use client';
import { ErrorBox, Loading, PageHead, useLoad } from '@/components/admin/shared';
import { PromosSection } from '@/components/admin/OffersSection';

// Admin Marketing module view (Ultimate backend): leads by attribution
// channel/campaign, declared UTM campaigns vs observed requests, funnel.
// No guest PII and no revenue figures on this surface, by design.
interface MarketingData {
  totals: { requests: number; confirmed: number; pending: number;
    requestToConfirmedPercent: number | null };
  leadsByChannel: any[]; leadsByCampaign: any[]; recentLeads: any[];
  campaigns: any[];
  funnel30d: { events: Record<string, number>;
    searchToRequestPercent: number | null; note: string };
}

export default function AdminMarketingPage() {
  const { data, error, loading } = useLoad<MarketingData>('/api/admin/marketing');
  return (
    <>
      <PageHead title="Marketing"
        subtitle="Leads par canal/campagne (attribution first-touch), conversion — sans données personnelles ni revenus" />
      <ErrorBox error={error} />
      {loading && !data ? <Loading /> : data ? (
        <>
          <div className="adm-grid adm-grid-stats">
            <div className="adm-stat"><div className="adm-stat-label">Demandes</div>
              <div className="adm-stat-value">{data.totals.requests}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Confirmées</div>
              <div className="adm-stat-value">{data.totals.confirmed}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">En attente</div>
              <div className="adm-stat-value">{data.totals.pending}</div></div>
            <div className="adm-stat"><div className="adm-stat-label">Conversion demande → confirmée</div>
              <div className="adm-stat-value">
                {data.totals.requestToConfirmedPercent ?? '—'} %</div></div>
          </div>

          <h2>Leads par canal</h2>
          <table className="adm-table"><thead><tr>
            <th>Canal</th><th>Demandes</th><th>Confirmées</th><th>En attente</th><th>Conversion</th>
          </tr></thead><tbody>
            {data.leadsByChannel.map((r) => (
              <tr key={r.channel}><td>{r.channel}</td><td>{r.requests}</td>
                <td>{r.confirmed}</td><td>{r.pending}</td>
                <td>{r.conversionPercent ?? '—'} %</td></tr>
            ))}
          </tbody></table>

          <h2>Campagnes UTM déclarées</h2>
          {data.campaigns.length === 0
            ? <p className="adm-empty">Aucune campagne déclarée (POST /api/admin/marketing).</p>
            : (
              <table className="adm-table"><thead><tr>
                <th>Campagne</th><th>UTM</th><th>Statut</th>
                <th>Demandes observées</th><th>Confirmées</th><th>Conversion</th>
              </tr></thead><tbody>
                {data.campaigns.map((c) => (
                  <tr key={c.id}><td>{c.name}</td>
                    <td>{c.utm_source}/{c.utm_medium}/{c.utm_campaign}</td>
                    <td>{c.status}</td><td>{c.observedRequests}</td>
                    <td>{c.observedConfirmed}</td>
                    <td>{c.conversionPercent ?? '—'} %</td></tr>
                ))}
              </tbody></table>
            )}

          <h2>Leads récents (sans coordonnées)</h2>
          <table className="adm-table"><thead><tr>
            <th>Référence</th><th>Appartement</th><th>Dates</th><th>Statut</th>
            <th>Canal</th><th>Campagne</th>
          </tr></thead><tbody>
            {data.recentLeads.map((l) => (
              <tr key={l.reference}><td>{l.reference}</td><td>{l.unit_name}</td>
                <td>{l.check_in} → {l.check_out}</td><td>{l.status}</td>
                <td>{l.channel}</td><td>{l.campaign ?? '—'}</td></tr>
            ))}
          </tbody></table>
          <p className="adm-muted">{data.funnel30d.note}</p>
        </>
      ) : null}
      <PromosSection />
    </>
  );
}
