import { getDb, type Db } from './db';
import { ensurePhase2Schema } from './notify';

// Marketing module data (Ultimate backend): leads from first-touch
// attribution + funnel events, UTM campaigns, conversion. Privacy by
// construction: no guest phone/email, no internal notes, no revenue
// figures — the MARKETING role reads this, so nothing here may carry
// PII or money. Attribution is client-claimed (rate-limited, organic
// evidence-checked): indicative, not billing-grade.

export async function marketingModule(db: Db = getDb()) {
  await ensurePhase2Schema(db);
  const leadsByChannel = await db.prepare(
    `SELECT attribution_channel AS channel, COUNT(*) AS requests,
            SUM(CASE WHEN status IN ('CONFIRMED','CHECKED_IN','CHECKED_OUT','COMPLETED')
                     THEN 1 ELSE 0 END) AS confirmed,
            SUM(CASE WHEN status IN ('PENDING_ADMIN_CONFIRMATION','ADMIN_REVIEW','AWAITING_PAYMENT')
                     THEN 1 ELSE 0 END) AS pending
     FROM reservations GROUP BY attribution_channel ORDER BY requests DESC`).all() as any[];
  const leadsByCampaign = await db.prepare(
    `SELECT attribution_source AS source, attribution_medium AS medium,
            attribution_campaign AS campaign, COUNT(*) AS requests,
            SUM(CASE WHEN status IN ('CONFIRMED','CHECKED_IN','CHECKED_OUT','COMPLETED')
                     THEN 1 ELSE 0 END) AS confirmed
     FROM reservations
     WHERE attribution_campaign IS NOT NULL AND attribution_campaign <> ''
     GROUP BY attribution_source, attribution_medium, attribution_campaign
     ORDER BY requests DESC LIMIT 50`).all() as any[];
  // Recent leads WITHOUT guest PII (reference + unit + dates + channel).
  const recentLeads = await db.prepare(
    `SELECT r.reference, r.status, r.check_in, r.check_out, r.nights,
            r.attribution_channel AS channel, r.attribution_source AS source,
            r.attribution_medium AS medium, r.attribution_campaign AS campaign,
            r.attribution_landing_path AS landing_path, r.created_at,
            u.name AS unit_name
     FROM reservations r JOIN accommodation_units u ON u.id = r.unit_id
     ORDER BY r.id DESC LIMIT 50`).all();
  const funnel = await db.prepare(
    `SELECT event, COUNT(*) AS n FROM analytics_events
     WHERE created_at >= datetime('now','-30 days') GROUP BY event`).all() as any[];
  const funnelByChannel = await db.prepare(
    `SELECT channel, event, COUNT(*) AS n FROM analytics_events
     WHERE created_at >= datetime('now','-30 days')
     GROUP BY channel, event`).all() as any[];
  const campaigns = await db.prepare(
    'SELECT * FROM marketing_campaigns ORDER BY id DESC').all() as any[];
  // Join declared campaigns to observed attribution (UTM campaign match).
  const campaignPerformance = campaigns.map((c) => {
    const observed = leadsByCampaign.filter(
      (l) => l.campaign === c.utm_campaign &&
        (!c.utm_source || l.source === c.utm_source) &&
        (!c.utm_medium || l.medium === c.utm_medium));
    const requests = observed.reduce((s, l) => s + Number(l.requests), 0);
    const confirmed = observed.reduce((s, l) => s + Number(l.confirmed), 0);
    return {
      ...c, observedRequests: requests, observedConfirmed: confirmed,
      conversionPercent: requests
        ? Math.round((confirmed / requests) * 1000) / 10 : null,
    };
  });
  const totals = leadsByChannel.reduce((acc, r) => ({
    requests: acc.requests + Number(r.requests),
    confirmed: acc.confirmed + Number(r.confirmed),
    pending: acc.pending + Number(r.pending),
  }), { requests: 0, confirmed: 0, pending: 0 });
  const eventCounts: Record<string, number> = {};
  for (const f of funnel) eventCounts[f.event] = Number(f.n);
  return {
    generatedAt: new Date().toISOString(),
    totals: {
      ...totals,
      requestToConfirmedPercent: totals.requests
        ? Math.round((totals.confirmed / totals.requests) * 1000) / 10 : null,
    },
    leadsByChannel: leadsByChannel.map((r) => ({
      ...r,
      conversionPercent: Number(r.requests)
        ? Math.round((Number(r.confirmed) / Number(r.requests)) * 1000) / 10 : null,
    })),
    leadsByCampaign,
    recentLeads,
    campaigns: campaignPerformance,
    funnel30d: {
      // Rolling 30×24h, UTC event timestamps. leadsByChannel totals
      // above are ALL-TIME reservations — not a funnel denominator.
      windowDays: 30, windowTimezone: 'UTC (rolling)',
      events: eventCounts,
      byChannel: funnelByChannel,
      searchToRequestPercent: eventCounts.availability_search
        ? Math.round(((eventCounts.booking_request ?? 0) /
            eventCounts.availability_search) * 1000) / 10 : null,
      note: 'Événements internes observés par le serveur (30 j). ' +
        'Visiteurs/sessions : indisponibles sans identifiant GA4 réel.',
    },
    visitors: null,
  };
}
