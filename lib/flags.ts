import { getDb, getSetting, type Db } from './db';

// ---------------------------------------------------------------------------
// Feature flags (Ultimate backend, 2026-12-12).
//
// GUARDRAIL: admin approval + pay on arrival are the live default and stay
// that way until management explicitly flips a flag here. Instant booking
// and online payment are complete, tested capabilities that ship
// DISABLED-BY-DEFAULT:
//   instant_booking_enabled = false
//   online_payment_enabled  = false
//   deposit_enabled         = false
// Flags live in the feature_flags table (seeded OFF by the boot migration),
// are readable by every admin role (so the UI can explain state honestly)
// and writable ONLY by the owner (flags:mutate). Every flip is audited by
// the API route. Turning a flag on never invents a payment provider:
// online payment additionally needs provider credentials in env
// (lib/payments.ts providerStatus) and verified prices per unit.
// ---------------------------------------------------------------------------

export const FLAG_KEYS = [
  'instant_booking_enabled',
  'online_payment_enabled',
  'deposit_enabled',
] as const;
export type FlagKey = (typeof FLAG_KEYS)[number];

export interface FeatureFlags {
  instant_booking_enabled: boolean;
  online_payment_enabled: boolean;
  deposit_enabled: boolean;
}

export const FLAG_DEFAULTS: FeatureFlags = {
  instant_booking_enabled: false,
  online_payment_enabled: false,
  deposit_enabled: false,
};

export const FLAG_DESCRIPTIONS: Record<FlagKey, string> = {
  instant_booking_enabled:
    'Confirmation immédiate sans validation admin (uniquement si disponibilité + prix vérifié + règles + paiement satisfait). OFF = validation manuelle (défaut actuel).',
  online_payment_enabled:
    'Paiement en ligne via un prestataire configuré (CMI via acquéreur / PayZone / ChariPay — voir docs/PAYMENT-CHANNEL-RESEARCH-2026-12-12.md ; Stripe indisponible au Maroc). OFF = paiement à l’arrivée (défaut actuel).',
  deposit_enabled:
    'Acompte en ligne à la réservation (pourcentage configurable). Requiert aussi le paiement en ligne configuré. OFF = aucun acompte (défaut actuel).',
};

export async function getFlags(db: Db = getDb()): Promise<FeatureFlags> {
  const out: FeatureFlags = { ...FLAG_DEFAULTS };
  try {
    const rows = await db.prepare('SELECT key, enabled FROM feature_flags').all() as any[];
    for (const r of rows) {
      if ((FLAG_KEYS as readonly string[]).includes(r.key))
        out[r.key as FlagKey] = Number(r.enabled) === 1;
    }
  } catch {
    // Table absent (pre-Ultimate DB mid-migration): safest answer is all OFF.
    return { ...FLAG_DEFAULTS };
  }
  return out;
}

export async function setFlag(
  db: Db, key: FlagKey, enabled: boolean, actor: string,
): Promise<FeatureFlags> {
  if (!(FLAG_KEYS as readonly string[]).includes(key))
    throw Object.assign(new Error(`Flag inconnu : ${key}`), { code: 'UNKNOWN_FLAG' });
  await db.prepare(
    `INSERT INTO feature_flags(key, enabled, updated_by, updated_at)
     VALUES(?,?,?,datetime('now'))
     ON CONFLICT(key) DO UPDATE SET enabled=excluded.enabled,
       updated_by=excluded.updated_by, updated_at=excluded.updated_at`)
    .run(key, enabled ? 1 : 0, actor);
  return getFlags(db);
}

/** Deposit percentage of the total charged online when deposit_enabled.
 *  Setting deposit_percent, default 30, clamped 1–100. */
export async function depositPercent(db: Db = getDb()): Promise<number> {
  const n = Number(await getSetting('deposit_percent', '30', db));
  return Number.isFinite(n) && n >= 1 && n <= 100 ? Math.trunc(n) : 30;
}

/** Hours a guest has to complete an online payment before the hold on the
 *  dates is released (AWAITING_PAYMENT expiry). Setting payment_hold_hours,
 *  default 2, clamped 1–72. */
export async function paymentHoldHours(db: Db = getDb()): Promise<number> {
  const n = Number(await getSetting('payment_hold_hours', '2', db));
  return Number.isFinite(n) && n >= 1 && n <= 72 ? Math.trunc(n) : 2;
}

// --- Cancellation rules (config, not invented policy) ----------------------
// Stored as settings so management owns the numbers. NOTE 2026-12-16:
// no cancellation deadline/fee is owner-approved for public promise;
// public copy stays neutral (conditions confirmed at booking) until
// management approves a policy. Internal values unchanged.
// Percent mode remains available if management reconfigures it. The fee
// is recorded as due — payment is at arrival, never auto-charged.
export interface CancellationRules {
  freeCancellationDays: number;   // cancel >= this many days before check-in: free
  lateFeePercent: number;         // % of total charged for late cancellation
  noShowFeePercent: number;       // % of total charged on no-show
  lateFeeMode: 'percent' | 'first_night'; // first_night = first night due
  configured: boolean;            // false while still on neutral defaults
}

export async function getCancellationRules(db: Db = getDb()): Promise<CancellationRules> {
  const raw = {
    free: await getSetting('cancellation_free_days', '', db),
    late: await getSetting('cancellation_late_fee_percent', '', db),
    noShow: await getSetting('no_show_fee_percent', '', db),
    mode: await getSetting('cancellation_late_fee_mode', '', db),
  };
  const clamp = (v: string, fallback: number, max: number) => {
    const n = Number(v);
    return v !== '' && Number.isFinite(n) && n >= 0 && n <= max ? Math.trunc(n) : fallback;
  };
  return {
    freeCancellationDays: clamp(raw.free, 0, 365),
    lateFeePercent: clamp(raw.late, 0, 100),
    noShowFeePercent: clamp(raw.noShow, 0, 100),
    lateFeeMode: raw.mode === 'first_night' ? 'first_night' : 'percent',
    configured: raw.free !== '' || raw.late !== '' || raw.noShow !== '' || raw.mode !== '',
  };
}

/** Fee (MAD) for cancelling `totalMad` on `today` for check-in `checkIn`.
 *  Pure function of the configured rules; 0 when unconfigured/free window. */
export function cancellationFeeMad(
  rules: CancellationRules, totalMad: number | null,
  checkIn: string, today: string, kind: 'cancel' | 'no_show' = 'cancel',
  nights = 1,
): number {
  if (totalMad == null || totalMad <= 0) return 0;
  const firstNight = Math.round(totalMad / Math.max(1, nights));
  if (kind === 'no_show')
    return rules.lateFeeMode === 'first_night'
      ? firstNight
      : Math.round((totalMad * rules.noShowFeePercent) / 100);
  const daysBefore = Math.round(
    (Date.parse(checkIn + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 86400_000);
  if (daysBefore >= rules.freeCancellationDays) return 0;
  return rules.lateFeeMode === 'first_night'
    ? firstNight
    : Math.round((totalMad * rules.lateFeePercent) / 100);
}
