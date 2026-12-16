// Public-site language routing (admin/API untouched).
// FR is unprefixed, AR = /ar/…, EN = /en/…, ES = /es/…. This middleware only stamps the
// language onto the request so the root layout renders <html lang dir>
// correctly on the server, and persists the visitor's choice in a cookie.
// It never redirects: an explicit URL always wins, so existing FR URLs keep
// working exactly as before.
import { NextResponse, type NextRequest } from 'next/server';
import { LANG_COOKIE, LANG_HEADER, stripLocale } from '@/lib/i18n';
import { isSameOrigin } from '@/lib/security';

export function middleware(req: NextRequest) {
  // Dynamic llms.txt: approved cancellation terms must reflect without
  // redeploy; the static public/llms.txt stays the pending-state source.
  if (req.nextUrl.pathname === '/llms.txt') {
    const url = req.nextUrl.clone();
    url.pathname = '/api/llms';
    return NextResponse.rewrite(url);
  }
  // CSRF: cookie-authenticated admin mutations must be same-origin
  // (defense in depth over SameSite=Lax). Public API untouched.
  if (req.nextUrl.pathname.startsWith('/api/admin/') &&
      !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      !isSameOrigin(req)) {
    return NextResponse.json({ error: 'Origine non autorisée' }, { status: 403 });
  }
  if (req.nextUrl.pathname.startsWith('/api/')) return NextResponse.next();
  // Canonical host at launch: www.centrico.ma -> centrico.ma (path+query
  // preserved). Canonical tags already point to the apex; this makes the
  // duplicate host unreachable instead of merely canonicalised.
  const reqHost = (req.headers.get('host') || req.nextUrl.host || '')
    .toLowerCase().split(':')[0];
  if (reqHost === 'www.centrico.ma') {
    const url = req.nextUrl.clone();
    url.protocol = 'https:';
    url.host = 'centrico.ma';
    url.port = '';
    return NextResponse.redirect(url, 308);
  }
  const { lang } = stripLocale(req.nextUrl.pathname);
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set(LANG_HEADER, lang);
  // Public-page marker for the root layout (Smart Assistant mount):
  // admin/API are excluded by the matcher, so they never carry it.
  requestHeaders.set('x-centrico-path', req.nextUrl.pathname);
  const res = NextResponse.next({ request: { headers: requestHeaders } });
  // Staging (onrender.com etc.) must not be indexed while canonicals point
  // to centrico.ma (still a placeholder). Once the real domain serves the
  // platform, the header disappears automatically — no code change needed.
  const host = (req.headers.get('host') || req.nextUrl.host || '')
    .toLowerCase().split(':')[0];
  if (host !== 'centrico.ma' && host !== 'www.centrico.ma')
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (req.cookies.get(LANG_COOKIE)?.value !== lang) {
    res.cookies.set(LANG_COOKIE, lang, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    });
  }
  return res;
}

export const config = {
  // Public pages only: skip admin, API, Next internals, media and any file
  // with an extension (sitemap.xml, robots.txt, images…).
  matcher: ['/llms.txt', '/((?!admin|_next|media|favicon.ico|.*\\..*).*)'],
};
