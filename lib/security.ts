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
  /^localhost$/i, /\.local$/i, /\.internal$/i,
  /^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./, /^0\./, /^\[?::1\]?$/, /^\[?fe80:/i, /^\[?fc/i, /^\[?fd/i,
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
