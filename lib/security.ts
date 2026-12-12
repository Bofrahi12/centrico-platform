// Vision 5.0 security helpers: CSRF origin check + iCal SSRF guard.

/** Same-origin check for cookie-authenticated mutations. Browsers always
 *  send Origin on POST/PATCH/DELETE; a cross-site form/fetch therefore
 *  carries a foreign Origin and is rejected. Absent Origin (curl, health
 *  checks, same-origin GET navigations) is allowed — the session cookie
 *  (SameSite=Lax, httpOnly) remains the primary control. */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  const host = req.headers.get('host');
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const PRIVATE_HOST = [
  /^localhost$/i, /\.local$/i, /\.internal$/i, /\.localhost$/i,
  /^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./, /^0\./, /^\[?::1\]?$/, /^\[?fe80:/i, /^\[?fc/i, /^\[?fd/i,
  // CGNAT 100.64/10, benchmarking 198.18/15, documentation/reserved ranges,
  // broadcast, and non-decimal IPv4 spellings (2130706433, 0x7f000001,
  // 0177.0.0.1) that URL parsers/resolvers may still interpret as loopback.
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./, /^198\.(1[89])\./,
  /^192\.0\.[02]\./, /^198\.51\.100\./, /^203\.0\.113\./,
  /^2(2[4-9]|3\d|4\d|5[0-5])\./, /^255\.255\.255\.255$/,
  /^\d+$/, /^0x[0-9a-f]+$/i, /^0\d+(\.\d+){1,3}$/,
];

/** iCal import URLs are fetched server-side: require https, no embedded
 *  credentials, and no literal private/loopback/link-local hosts (SSRF).
 *  Real Booking.com/Airbnb export URLs are public https and pass. */
export function validateIcalUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  let u: URL;
  try { u = new URL(raw); } catch { return { ok: false, error: 'URL iCal invalide.' }; }
  if (u.protocol !== 'https:')
    return { ok: false, error: 'URL iCal : https uniquement.' };
  if (u.username || u.password)
    return { ok: false, error: 'URL iCal : identifiants intégrés interdits.' };
  if (PRIVATE_HOST.some((re) => re.test(u.hostname)))
    return { ok: false, error: 'URL iCal : hôte privé/local interdit.' };
  return { ok: true, url: u.toString() };
}

/** CSV cell escaping with formula-injection neutralization: a cell whose
 *  first non-space character is = + - @ (or a tab/CR, which Excel strips
 *  before evaluating) is prefixed with a single quote so spreadsheet apps
 *  treat it as text, never as a formula. Guest-controlled fields (name,
 *  special requests) reach the admin CSV export. */
export function csvCell(value: unknown): string {
  let v = String(value ?? '');
  if (/^[\t\r]/.test(v) || /^\s*[=+\-@]/.test(v)) v = "'" + v;
  return `"${v.replace(/"/g, '""')}"`;
}

/** Reject CR/LF (header injection) in values interpolated into SMTP
 *  headers / envelope. Returns the trimmed value or null when unsafe. */
export function safeHeaderValue(value: string): string | null {
  const v = String(value ?? '').trim();
  if (!v || /[\r\n]/.test(v)) return null;
  return v;
}

const EMAIL_RE = /^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/;
export function isSafeEmail(value: string): boolean {
  return EMAIL_RE.test(String(value ?? '').trim());
}
