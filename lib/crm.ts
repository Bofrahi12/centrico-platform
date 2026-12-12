import { getDb, type Db } from './db';
import { normalizePhone } from './booking';

// Lightweight CRM (Vision 5.0). Source of truth stays guests/reservations;
// a "client" is every booking sharing one digit-normalized phone number
// (+212 6… / 06… / 00212… = same person). crm_profiles only adds
// admin-curated data (preferences, internal notes, follow-up reminder).
// Privacy: no new PII is collected from guests; profiles are admin-only
// and never exposed on public routes.

export interface CrmClient {
  phoneNorm: string;
  name: string;
  phone: string;
  email: string | null;
  bookings: number;
  confirmedStays: number;
  nights: number;
  totalMad: number | null;      // sum of known totals (null = none priced)
  paidMad: number;               // money actually recorded (net refunds)
  firstBookingAt: string;
  lastCheckIn: string;
  nextCheckIn: string | null;
  returning: boolean;            // >= 2 confirmed-or-better stays
  units: string[];
  profile: {
    display_name: string; email: string; language: string;
    preferences: string; internal_notes: string; tags: string;
    follow_up_at: string | null; follow_up_note: string;
    marketing_consent: number; marketing_consent_at: string | null;
    marketing_consent_source: string;
  } | null;
  history: {
    reference: string; unit_name: string; check_in: string; check_out: string;
    nights: number; status: string; total_mad: number | null; source: string;
    created_at: string;
  }[];
  communications: {
    id: number; channel: string; event: string; subject: string;
    status: string; created_at: string; reference: string | null;
  }[];
}

const CONFIRMED = ['CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'COMPLETED'];

export async function listClients(db: Db = getDb(), today?: string): Promise<CrmClient[]> {
  const day = today ?? new Date().toISOString().slice(0, 10);
  const rows = await db.prepare(
    `SELECT r.reference, r.check_in, r.check_out, r.nights, r.status, r.total_mad,
            r.source, r.created_at, u.name AS unit_name,
            g.full_name, g.phone, g.email,
            COALESCE((SELECT SUM(amount_mad) FROM payments
                      WHERE reservation_id = r.id AND kind IN ('payment','refund')),0) AS paid
     FROM reservations r
     JOIN guests g ON g.id = r.guest_id
     JOIN accommodation_units u ON u.id = r.unit_id
     ORDER BY r.created_at`).all() as any[];
  const profiles = new Map<string, any>();
  for (const p of await db.prepare('SELECT * FROM crm_profiles').all() as any[])
    profiles.set(p.phone_norm, p);
  const comms = await db.prepare(
    `SELECT n.id, n.channel, n.event, n.subject, n.status, n.created_at,
            r.reference, g.phone
     FROM notification_logs n
     JOIN reservations r ON r.id = n.reservation_id
     JOIN guests g ON g.id = r.guest_id
     ORDER BY n.id DESC`).all() as any[];

  const byPhone = new Map<string, CrmClient>();
  for (const r of rows) {
    const key = normalizePhone(r.phone);
    let c = byPhone.get(key);
    if (!c) {
      const p = profiles.get(key);
      c = {
        phoneNorm: key, name: r.full_name, phone: r.phone, email: r.email ?? null,
        bookings: 0, confirmedStays: 0, nights: 0, totalMad: null, paidMad: 0,
        firstBookingAt: r.created_at, lastCheckIn: r.check_in, nextCheckIn: null,
        returning: false, units: [],
        profile: p ? {
          display_name: p.display_name, email: p.email, language: p.language,
          preferences: p.preferences, internal_notes: p.internal_notes, tags: p.tags,
          follow_up_at: p.follow_up_at, follow_up_note: p.follow_up_note,
          marketing_consent: Number(p.marketing_consent ?? 0),
          marketing_consent_at: p.marketing_consent_at ?? null,
          marketing_consent_source: p.marketing_consent_source ?? '',
        } : null,
        history: [], communications: [],
      };
      byPhone.set(key, c);
    }
    c.name = r.full_name;                       // latest spelling wins
    if (r.email) c.email = r.email;
    c.bookings++;
    if (CONFIRMED.includes(r.status)) {
      c.confirmedStays++;
      c.nights += Number(r.nights) || 0;
      if (r.total_mad != null) c.totalMad = (c.totalMad ?? 0) + Number(r.total_mad);
      if (r.check_in >= day && (!c.nextCheckIn || r.check_in < c.nextCheckIn))
        c.nextCheckIn = r.check_in;
    }
    c.paidMad += Number(r.paid) || 0;
    if (r.check_in > c.lastCheckIn) c.lastCheckIn = r.check_in;
    if (!c.units.includes(r.unit_name)) c.units.push(r.unit_name);
    c.history.push({
      reference: r.reference, unit_name: r.unit_name, check_in: r.check_in,
      check_out: r.check_out, nights: r.nights, status: r.status,
      total_mad: r.total_mad, source: r.source, created_at: r.created_at,
    });
  }
  for (const n of comms) {
    const c = byPhone.get(normalizePhone(n.phone));
    if (c && c.communications.length < 30)
      c.communications.push({
        id: n.id, channel: n.channel, event: n.event, subject: n.subject,
        status: n.status, created_at: n.created_at, reference: n.reference,
      });
  }
  const out = [...byPhone.values()];
  for (const c of out) {
    c.returning = c.confirmedStays >= 2;
    c.history.reverse();                        // newest first
  }
  // Follow-ups due first, then most recent activity.
  return out.sort((a, b) => {
    const af = a.profile?.follow_up_at, bf = b.profile?.follow_up_at;
    if (af && bf) return af.localeCompare(bf);
    if (af) return -1;
    if (bf) return 1;
    return b.lastCheckIn.localeCompare(a.lastCheckIn);
  });
}

export interface CrmProfileInput {
  displayName?: string; email?: string; language?: string;
  preferences?: string; internalNotes?: string; tags?: string;
  followUpAt?: string | null; followUpNote?: string;
  /** Explicit marketing opt-in/out recorded by admin (with source). */
  marketingConsent?: boolean; marketingConsentSource?: string;
}

export async function upsertProfile(phoneNorm: string, input: CrmProfileInput,
  actor: string, db: Db = getDb()) {
  const cur = await db.prepare('SELECT * FROM crm_profiles WHERE phone_norm = ?')
    .get(phoneNorm) as any;
  const v = {
    display_name: input.displayName ?? cur?.display_name ?? '',
    email: input.email ?? cur?.email ?? '',
    language: input.language ?? cur?.language ?? '',
    preferences: input.preferences ?? cur?.preferences ?? '',
    internal_notes: input.internalNotes ?? cur?.internal_notes ?? '',
    tags: input.tags ?? cur?.tags ?? '',
    follow_up_at: input.followUpAt !== undefined ? input.followUpAt : (cur?.follow_up_at ?? null),
    follow_up_note: input.followUpNote ?? cur?.follow_up_note ?? '',
    marketing_consent: input.marketingConsent !== undefined
      ? (input.marketingConsent ? 1 : 0) : Number(cur?.marketing_consent ?? 0),
    marketing_consent_at: input.marketingConsent !== undefined
      ? new Date().toISOString() : (cur?.marketing_consent_at ?? null),
    marketing_consent_source: input.marketingConsent !== undefined
      ? (input.marketingConsentSource ?? 'admin') : (cur?.marketing_consent_source ?? ''),
  };
  await db.prepare(
    `INSERT INTO crm_profiles(phone_norm, display_name, email, language, preferences,
       internal_notes, tags, follow_up_at, follow_up_note,
       marketing_consent, marketing_consent_at, marketing_consent_source,
       updated_by, updated_at)
     VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now'))
     ON CONFLICT(phone_norm) DO UPDATE SET
       display_name=excluded.display_name, email=excluded.email,
       language=excluded.language, preferences=excluded.preferences,
       internal_notes=excluded.internal_notes, tags=excluded.tags,
       follow_up_at=excluded.follow_up_at, follow_up_note=excluded.follow_up_note,
       marketing_consent=excluded.marketing_consent,
       marketing_consent_at=excluded.marketing_consent_at,
       marketing_consent_source=excluded.marketing_consent_source,
       updated_by=excluded.updated_by, updated_at=excluded.updated_at`)
    .run(phoneNorm, v.display_name, v.email, v.language, v.preferences,
      v.internal_notes, v.tags, v.follow_up_at, v.follow_up_note,
      v.marketing_consent, v.marketing_consent_at, v.marketing_consent_source, actor);
  return v;
}

/** Follow-up reminders due today or overdue (for admin alerts). */
export async function dueFollowUps(db: Db = getDb(), today?: string) {
  const day = today ?? new Date().toISOString().slice(0, 10);
  return await db.prepare(
    `SELECT phone_norm, display_name, follow_up_at, follow_up_note
     FROM crm_profiles
     WHERE follow_up_at IS NOT NULL AND follow_up_at <= ?
     ORDER BY follow_up_at`).all(day) as any[];
}
