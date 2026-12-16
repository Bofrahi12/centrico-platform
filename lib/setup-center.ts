import { getDb, getSetting, setSetting, audit, type Db } from './db';

// Integration & Property Setup Center (admin, staging-first).
// - C7 and C12 have NO individual Booking.com listing (management map
//   2026-12-13: Booking hotel_id NONE). Never request a Booking iCal
//   URL for them.
// - Apartment evidence is admin-side only. Disputed specs stay omitted
//   publicly (lib/editorial DISPUTED_SPECS) until management approves
//   evidence here AND a later release wires approved values in; saving
//   or approving evidence never changes public pages by itself.
// - Cancellation terms publish ONLY via the explicit approve+publish
//   admin action. Until then public copy stays neutral/pending.

export const NO_BOOKING_LISTING_SLUGS = ['centrico-7', 'centrico-12'] as const;
export const hasBookingListing = (slug: string) =>
  !(NO_BOOKING_LISTING_SLUGS as readonly string[]).includes(slug);

// --- Last test results (per module / per feed), settings-backed --------
export async function recordTestResult(key: string, ok: boolean, detail: string, db: Db = getDb()) {
  await setSetting(`int_last_test_${key}`,
    JSON.stringify({ ok, at: new Date().toISOString(), detail: detail.slice(0, 200) }), db);
}
export async function lastTestResult(key: string, db: Db = getDb()) {
  try {
    const raw = await getSetting(`int_last_test_${key}`, '', db);
    return raw ? JSON.parse(raw) as { ok: boolean; at: string; detail: string } : null;
  } catch { return null; }
}

// --- Apartment evidence --------------------------------------------------
export type EvidenceStatus = 'pending' | 'approved' | 'rejected';
export interface ApartmentEvidence {
  unit_slug: string; bedrooms: number | null; beds: number | null;
  bed_types: string; source: string; verified_date: string;
  approval_status: EvidenceStatus; updated_by: string; updated_at: string;
}
export async function ensureEvidenceSchema(db: Db = getDb()) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS apartment_evidence (
    unit_slug TEXT PRIMARY KEY, bedrooms INTEGER, beds INTEGER,
    bed_types TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT '',
    verified_date TEXT NOT NULL DEFAULT '',
    approval_status TEXT NOT NULL DEFAULT 'pending',
    updated_by TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now')))`).run();
}
export async function listEvidence(db: Db = getDb()): Promise<ApartmentEvidence[]> {
  await ensureEvidenceSchema(db);
  return await db.prepare('SELECT * FROM apartment_evidence ORDER BY unit_slug').all() as any[];
}
export async function saveEvidence(input: {
  unitSlug: string; bedrooms: number | null; beds: number | null;
  bedTypes: string; source: string; verifiedDate: string;
}, actor: string, db: Db = getDb()) {
  await ensureEvidenceSchema(db);
  // Any edit resets approval to pending: changed facts need re-approval.
  await db.prepare(`INSERT INTO apartment_evidence
    (unit_slug,bedrooms,beds,bed_types,source,verified_date,approval_status,updated_by,updated_at)
    VALUES(?,?,?,?,?,?,'pending',?,datetime('now'))
    ON CONFLICT(unit_slug) DO UPDATE SET bedrooms=excluded.bedrooms, beds=excluded.beds,
      bed_types=excluded.bed_types, source=excluded.source,
      verified_date=excluded.verified_date, approval_status='pending',
      updated_by=excluded.updated_by, updated_at=datetime('now')`)
    .run(input.unitSlug, input.bedrooms, input.beds, input.bedTypes,
      input.source, input.verifiedDate, actor);
  await audit(actor, 'evidence_save', 'apartment_evidence', input.unitSlug,
    `bedrooms=${input.bedrooms} beds=${input.beds} source=${input.source}`.slice(0, 200), db);
}
export async function setEvidenceStatus(unitSlug: string, status: EvidenceStatus,
  actor: string, db: Db = getDb()) {
  await ensureEvidenceSchema(db);
  const row = await db.prepare('SELECT unit_slug FROM apartment_evidence WHERE unit_slug = ?')
    .get(unitSlug) as any;
  if (!row) return { ok: false, error: 'Aucune preuve enregistrée pour cet appartement.' };
  await db.prepare(`UPDATE apartment_evidence SET approval_status = ?, updated_by = ?,
    updated_at = datetime('now') WHERE unit_slug = ?`).run(status, actor, unitSlug);
  await audit(actor, `evidence_${status}`, 'apartment_evidence', unitSlug, '', db);
  return { ok: true };
}
/** Public gate: evidence may feed public display ONLY when approved.
 *  Currently nothing public reads this — disputed specs stay omitted. */
export const evidencePublishable = (e?: ApartmentEvidence | null) =>
  Boolean(e && e.approval_status === 'approved');

// --- Cancellation approval & publication ---------------------------------
export interface CancellationApproval {
  status: 'pending' | 'approved_published';
  freeDays: string; lateFeeMode: 'percent' | 'first_night';
  lateFeePercent: string; noShowFeePercent: string;
  approvedBy: string; approvedAt: string;
}
export async function cancellationApproval(db: Db = getDb()): Promise<CancellationApproval> {
  const g = (k: string) => getSetting(k, '', db);
  return {
    status: (await g('cancellation_publication_status')) === 'approved_published'
      ? 'approved_published' : 'pending',
    freeDays: await g('cancellation_draft_free_days'),
    lateFeeMode: (await g('cancellation_draft_late_fee_mode')) === 'first_night'
      ? 'first_night' : 'percent',
    lateFeePercent: await g('cancellation_draft_late_fee_percent'),
    noShowFeePercent: await g('cancellation_draft_no_show_fee_percent'),
    approvedBy: await g('cancellation_approved_by'),
    approvedAt: await g('cancellation_approved_at'),
  };
}
export async function saveCancellationDraft(terms: {
  freeDays: string; lateFeeMode: string; lateFeePercent: string; noShowFeePercent: string;
}, actor: string, db: Db = getDb()) {
  // Draft only: never touches the live rule settings or public copy.
  await setSetting('cancellation_draft_free_days', terms.freeDays, db);
  await setSetting('cancellation_draft_late_fee_mode',
    terms.lateFeeMode === 'first_night' ? 'first_night' : 'percent', db);
  await setSetting('cancellation_draft_late_fee_percent', terms.lateFeePercent, db);
  await setSetting('cancellation_draft_no_show_fee_percent', terms.noShowFeePercent, db);
  await audit(actor, 'cancellation_draft_save', 'cancellation', '', '', db);
}
/** Explicit management approve+publish. Copies draft into the live rule
 *  settings read by lib/flags and flips publication status. Refuses an
 *  empty draft. Never called automatically. */
export async function approvePublishCancellation(actor: string, db: Db = getDb()) {
  const draft = await cancellationApproval(db);
  if (draft.freeDays === '' && draft.lateFeePercent === '' && draft.noShowFeePercent === '')
    return { ok: false, error: 'Brouillon vide : saisissez les conditions approuvées par la direction avant publication.' };
  await setSetting('cancellation_free_days', draft.freeDays, db);
  await setSetting('cancellation_late_fee_mode', draft.lateFeeMode, db);
  await setSetting('cancellation_late_fee_percent', draft.lateFeePercent, db);
  await setSetting('no_show_fee_percent', draft.noShowFeePercent, db);
  await setSetting('cancellation_publication_status', 'approved_published', db);
  await setSetting('cancellation_approved_by', actor, db);
  await setSetting('cancellation_approved_at', new Date().toISOString(), db);
  await audit(actor, 'cancellation_approve_publish', 'cancellation', '',
    `freeDays=${draft.freeDays} mode=${draft.lateFeeMode}`, db);
  return { ok: true };
}
export async function unpublishCancellation(actor: string, db: Db = getDb()) {
  await setSetting('cancellation_publication_status', 'pending', db);
  await audit(actor, 'cancellation_unpublish', 'cancellation', '', '', db);
  return { ok: true };
}
/** Public cancellation text: neutral/pending until approve+publish.
 *  Wired into FAQ, /annulation + /conditions (PolicyView), apartment /
 *  reservation bullets, the Smart Assistant (via /api/assistant) and
 *  /llms.txt (dynamic route). Pending wording must stay byte-identical
 *  to the static dict copy. */
export function publicCancellationText(a: CancellationApproval, lang: 'fr' | 'en' | 'ar' | 'es') {
  if (a.status !== 'approved_published') return {
    fr: 'Les conditions d’annulation sont confirmées par l’administration lors de la réservation.',
    en: 'Cancellation conditions are confirmed by our team at booking.',
    ar: 'تؤكد الإدارة شروط الإلغاء عند الحجز.',
    es: 'Las condiciones de cancelación las confirma la administración al reservar.',
  }[lang];
  const d = a.freeDays.trim();
  const late = a.lateFeePercent.trim();
  const noShow = a.noShowFeePercent.trim();
  const parts: Record<string, string[]> = { fr: [], en: [], ar: [], es: [] };
  if (d) {
    parts.fr.push(`Annulation gratuite jusqu’à ${d} jours avant l’arrivée`);
    parts.en.push(`Free cancellation up to ${d} days before arrival`);
    parts.ar.push(`الإلغاء مجاني حتى ${d} أيام قبل الوصول`);
    parts.es.push(`Cancelación gratuita hasta ${d} días antes de la llegada`);
  }
  if (a.lateFeeMode === 'first_night') {
    parts.fr.push('passé ce délai, en cas d’annulation tardive ou de non-présentation, la première nuit est due');
    parts.en.push('after that deadline, in the event of late cancellation or no-show, the first night is due');
    parts.ar.push('وبعد هذا الأجل، في حال الإلغاء المتأخر أو عدم الحضور، تُستحق الليلة الأولى');
    parts.es.push('pasado ese plazo, en caso de cancelación tardía o no presentación, se deberá la primera noche');
  } else {
    if (late) {
      parts.fr.push(`annulation tardive : ${late} % du total du séjour dus`);
      parts.en.push(`late cancellation: ${late}% of the stay total due`);
      parts.ar.push(`الإلغاء المتأخر: ${late}% من مجموع الإقامة مستحق`);
      parts.es.push(`cancelación tardía: ${late}% del total de la estancia debido`);
    }
    if (noShow) {
      parts.fr.push(`non-présentation : ${noShow} % du total du séjour dus`);
      parts.en.push(`no-show: ${noShow}% of the stay total due`);
      parts.ar.push(`عدم الحضور: ${noShow}% من مجموع الإقامة مستحق`);
      parts.es.push(`no presentación: ${noShow}% del total de la estancia debido`);
    }
  }
  const pay = {
    fr: 'Le paiement s’effectue à l’arrivée, sans prépaiement en ligne.',
    en: 'Payment is made on arrival, with no online prepayment.',
    ar: 'والدفع يتم عند الوصول، دون دفع مسبق عبر الإنترنت.',
    es: 'El pago se realiza a la llegada, sin pago anticipado en línea.',
  }[lang];
  const body = parts[lang].join(lang === 'ar' ? '؛ ' : '; ');
  const cap = body ? body.charAt(0).toUpperCase() + body.slice(1) + '. ' : '';
  return cap + pay;
}

/** Replace the static pending cancellation copy inside a public string
 *  with the approved terms. No-op (byte-identical) while pending, so
 *  unpublish restores the exact neutral wording. Consumes the trailing
 *  pay-at-arrival sentence when present (approved text carries its own). */
const PENDING_PATTERNS: Record<string, RegExp[]> = {
  fr: [
    /Les conditions d’annulation sont confirmées par l’administration lors de la réservation\.( Le paiement s’effectue à l’arrivée, sans prépaiement en ligne\.)?/,
    /Conditions d’annulation confirmées par l’administration lors de la réservation — paiement à l’arrivée/,
  ],
  en: [
    /Cancellation conditions are confirmed by our team at booking\.( Payment is made on arrival, with no online prepayment\.)?/,
    /Cancellation conditions confirmed by our team at booking — payment on arrival/,
  ],
  ar: [
    /تؤكد الإدارة شروط الإلغاء عند الحجز\.( والدفع يتم عند الوصول، دون دفع مسبق عبر الإنترنت\.)?/,
    /شروط الإلغاء تؤكدها الإدارة عند الحجز — الدفع عند الوصول/,
  ],
  es: [
    /Las condiciones de cancelación las confirma la administración al reservar\.( El pago se realiza a la llegada, sin pago anticipado en línea\.)?/,
    /Condiciones de cancelación confirmadas por la administración al reservar — pago a la llegada/,
  ],
};
export function overridePendingCancellation(
  text: string, a: CancellationApproval, lang: 'fr' | 'en' | 'ar' | 'es',
): string {
  if (a.status !== 'approved_published') return text;
  let out = text;
  for (const re of PENDING_PATTERNS[lang])
    out = out.replace(re, publicCancellationText(a, lang));
  return out;
}
